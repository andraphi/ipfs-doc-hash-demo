import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Web3Storage } from 'web3.storage';
import './App.css';

// CONFIGURATION - Update these after deploying your contract
const CONTRACT_ADDRESS = '0x_YOUR_CONTRACT_ADDRESS_HERE';
const CONTRACT_ABI = [
  "function addDocument(string memory cid) public",
  "function getDocuments(address user) public view returns (string[] memory)",
  "function getDocumentCount(address user) public view returns (uint256)",
  "function totalDocuments() public view returns (uint256)",
  "event DocumentAdded(address indexed user, string cid, uint256 timestamp)"
];

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [documents, setDocuments] = useState([]);
  const [web3StorageClient, setWeb3StorageClient] = useState(null);

  // Initialize Web3.Storage client
  useEffect(() => {
    // Get your token from https://web3.storage
    const token = import.meta.env.VITE_WEB3_STORAGE_TOKEN || 'YOUR_TOKEN_HERE';
    if (token && token !== 'YOUR_TOKEN_HERE') {
      const client = new Web3Storage({ token });
      setWeb3StorageClient(client);
    }
  }, []);

  // Connect wallet
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setStatus({ type: 'error', message: 'Please install MetaMask!' });
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      setProvider(provider);
      setSigner(signer);
      setAccount(address);

      // Initialize contract
      const contractInstance = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );
      setContract(contractInstance);

      setStatus({ type: 'success', message: `Connected: ${address.slice(0, 6)}...${address.slice(-4)}` });

      // Load documents
      await loadDocuments(contractInstance, address);
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to connect wallet' });
    }
  };

  // Load user's documents
  const loadDocuments = async (contractInstance, userAddress) => {
    try {
      const docs = await contractInstance.getDocuments(userAddress);
      setDocuments(docs);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  // Handle file selection
  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setStatus({ type: 'info', message: `Selected: ${selectedFile.name}` });
    }
  };

  // Upload to IPFS and store CID on blockchain
  const handleUpload = async () => {
    if (!file) {
      setStatus({ type: 'error', message: 'Please select a file first' });
      return;
    }

    if (!web3StorageClient) {
      setStatus({ type: 'error', message: 'Web3.Storage not configured. Add your token to .env.local' });
      return;
    }

    if (!contract) {
      setStatus({ type: 'error', message: 'Please connect your wallet first' });
      return;
    }

    setUploading(true);
    setStatus({ type: 'info', message: 'Uploading to IPFS...' });

    try {
      // Upload to IPFS via Web3.Storage
      const cid = await web3StorageClient.put([file], {
        name: file.name,
        maxRetries: 3
      });

      setStatus({ type: 'info', message: `IPFS CID: ${cid}. Storing on blockchain...` });

      // Store CID on blockchain
      const tx = await contract.addDocument(cid);
      setStatus({ type: 'info', message: 'Transaction sent. Waiting for confirmation...' });

      await tx.wait();

      setStatus({
        type: 'success',
        message: `✅ Success! CID: ${cid} stored on blockchain`
      });

      // Reload documents
      await loadDocuments(contract, account);

      // Reset file input
      setFile(null);
    } catch (error) {
      console.error('Upload error:', error);
      setStatus({
        type: 'error',
        message: `Error: ${error.message || 'Upload failed'}`
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🗂️ IPFS Document Store</h1>
        <p>Upload files to IPFS & store proofs on-chain</p>
      </header>

      <div className="card">
        {!account ? (
          <div>
            <h2>Connect Your Wallet</h2>
            <button className="btn" onClick={connectWallet}>
              Connect MetaMask
            </button>
          </div>
        ) : (
          <>
            <div className="wallet-info">
              <p><strong>Connected:</strong> {account.slice(0, 6)}...{account.slice(-4)}</p>
              <p><strong>Network:</strong> {provider ? 'Connected' : 'Disconnected'}</p>
            </div>

            <div className="upload-section">
              <h2>Upload Document</h2>
              <div className="file-input">
                <input
                  type="file"
                  id="file-upload"
                  onChange={handleFileSelect}
                  disabled={uploading}
                />
                <label htmlFor="file-upload">
                  {file ? `📄 ${file.name}` : '📤 Click to select file'}
                </label>
              </div>

              <button
                className="btn"
                onClick={handleUpload}
                disabled={!file || uploading}
              >
                {uploading ? 'Uploading...' : 'Upload to IPFS & Store on Blockchain'}
              </button>
            </div>

            {status.message && (
              <div className={`status ${status.type}`}>
                {status.message}
              </div>
            )}

            {documents.length > 0 && (
              <div className="documents-list">
                <h3>Your Documents ({documents.length})</h3>
                {documents.map((cid, index) => (
                  <div key={index} className="document-item">
                    <div>
                      <code>{cid}</code>
                      <br />
                      <a
                        href={`https://ipfs.io/ipfs/${cid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link"
                      >
                        View on IPFS Gateway →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="card">
        <h3>📚 How It Works</h3>
        <ol style={{ lineHeight: '1.8', color: '#555' }}>
          <li>Connect your MetaMask wallet</li>
          <li>Select a file to upload</li>
          <li>File is uploaded to IPFS via Web3.Storage</li>
          <li>IPFS CID (hash) is stored on Polygon blockchain</li>
          <li>Your document is now provably stored and timestamped!</li>
        </ol>
      </div>
    </div>
  );
}

export default App;
