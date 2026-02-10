const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DocumentStore", function () {
  let documentStore;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const DocumentStore = await ethers.getContractFactory("DocumentStore");
    documentStore = await DocumentStore.deploy();
    await documentStore.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should start with zero total documents", async function () {
      expect(await documentStore.totalDocuments()).to.equal(0);
    });
  });

  describe("Adding Documents", function () {
    it("Should add a document and emit event", async function () {
      const cid = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";

      await expect(documentStore.connect(addr1).addDocument(cid))
        .to.emit(documentStore, "DocumentAdded")
        .withArgs(addr1.address, cid, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));

      expect(await documentStore.totalDocuments()).to.equal(1);
    });

    it("Should not allow empty CID", async function () {
      await expect(
        documentStore.connect(addr1).addDocument("")
      ).to.be.revertedWith("CID cannot be empty");
    });

    it("Should store multiple documents for same user", async function () {
      const cid1 = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";
      const cid2 = "bafkreifjjcie6lypi6ny7amxnfftagclbuxndqonfipmb64f2km2devei4";

      await documentStore.connect(addr1).addDocument(cid1);
      await documentStore.connect(addr1).addDocument(cid2);

      expect(await documentStore.getDocumentCount(addr1.address)).to.equal(2);
      expect(await documentStore.totalDocuments()).to.equal(2);
    });
  });

  describe("Retrieving Documents", function () {
    it("Should get all documents for a user", async function () {
      const cid1 = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";
      const cid2 = "bafkreifjjcie6lypi6ny7amxnfftagclbuxndqonfipmb64f2km2devei4";

      await documentStore.connect(addr1).addDocument(cid1);
      await documentStore.connect(addr1).addDocument(cid2);

      const docs = await documentStore.getDocuments(addr1.address);
      expect(docs.length).to.equal(2);
      expect(docs[0]).to.equal(cid1);
      expect(docs[1]).to.equal(cid2);
    });

    it("Should get document by index", async function () {
      const cid = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";

      await documentStore.connect(addr1).addDocument(cid);

      expect(await documentStore.getDocument(addr1.address, 0)).to.equal(cid);
    });

    it("Should revert when accessing invalid index", async function () {
      await expect(
        documentStore.getDocument(addr1.address, 0)
      ).to.be.revertedWith("Index out of bounds");
    });

    it("Should return empty array for users with no documents", async function () {
      const docs = await documentStore.getDocuments(addr1.address);
      expect(docs.length).to.equal(0);
    });
  });

  describe("Multiple Users", function () {
    it("Should keep documents separate per user", async function () {
      const cid1 = "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi";
      const cid2 = "bafkreifjjcie6lypi6ny7amxnfftagclbuxndqonfipmb64f2km2devei4";

      await documentStore.connect(addr1).addDocument(cid1);
      await documentStore.connect(addr2).addDocument(cid2);

      const docs1 = await documentStore.getDocuments(addr1.address);
      const docs2 = await documentStore.getDocuments(addr2.address);

      expect(docs1.length).to.equal(1);
      expect(docs2.length).to.equal(1);
      expect(docs1[0]).to.equal(cid1);
      expect(docs2[0]).to.equal(cid2);
      expect(await documentStore.totalDocuments()).to.equal(2);
    });
  });
});
