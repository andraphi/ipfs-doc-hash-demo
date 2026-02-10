const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying DocumentStore contract...");

  const DocumentStore = await hre.ethers.getContractFactory("DocumentStore");
  const documentStore = await DocumentStore.deploy();

  await documentStore.waitForDeployment();

  const address = await documentStore.getAddress();

  console.log("✅ DocumentStore deployed to:", address);
  console.log("📝 Save this address for your frontend!");
  console.log("");
  console.log("Network:", hre.network.name);
  console.log("Chain ID:", hre.network.config.chainId);
  console.log("");
  console.log("🔍 Verify on block explorer:");
  console.log(`npx hardhat verify --network ${hre.network.name} ${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
