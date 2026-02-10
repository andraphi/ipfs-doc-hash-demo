// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DocumentStore
 * @dev Store IPFS CIDs (hashes) on-chain for document provenance
 * @notice Simple contract for bounty submissions and hackathons
 */
contract DocumentStore {
    // Mapping from user address to array of document CIDs
    mapping(address => string[]) public documents;
    
    // Total documents stored globally
    uint256 public totalDocuments;

    // Event emitted when a new document is added
    event DocumentAdded(address indexed user, string cid, uint256 timestamp);

    /**
     * @dev Add a new document CID to the caller's storage
     * @param cid The IPFS Content Identifier (hash)
     */
    function addDocument(string memory cid) public {
        require(bytes(cid).length > 0, "CID cannot be empty");
        documents[msg.sender].push(cid);
        totalDocuments++;
        emit DocumentAdded(msg.sender, cid, block.timestamp);
    }

    /**
     * @dev Get all documents for a specific user
     * @param user The address to query
     * @return Array of IPFS CIDs
     */
    function getDocuments(address user) public view returns (string[] memory) {
        return documents[user];
    }

    /**
     * @dev Get the number of documents for a specific user
     * @param user The address to query
     * @return Number of documents
     */
    function getDocumentCount(address user) public view returns (uint256) {
        return documents[user].length;
    }

    /**
     * @dev Get a specific document CID by index
     * @param user The address to query
     * @param index The index in the user's document array
     * @return The IPFS CID
     */
    function getDocument(address user, uint256 index) public view returns (string memory) {
        require(index < documents[user].length, "Index out of bounds");
        return documents[user][index];
    }
}
