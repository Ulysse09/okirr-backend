import { rpcClient } from "./viemClient.mjs";
import { getLogs } from "viem/actions";


const SPG_ABI = [
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "from", "type": "address" },
      { "indexed": true, "internalType": "address", "name": "to", "type": "address" },
      { "indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256" }
    ],
    "name": "Transfer",
    "type": "event"
    
  }
];



const account = {
address:process.env.WALLET_ADDRESS
};


export async function getMyMintedTokenIds() {
  try{
    
    
    const logs = await getLogs(rpcClient,{
      address:process.env.NFT_ADDRESS,
      fromBlock: "0x0",
      toBlock: "latest",
      event: SPG_ABI[0]
    });

  


    
    
  const mintLogs = logs.filter(
  e => e.args.from === process.env.MINT_ADDRESS &&
    e.args.to.toLowerCase() === account.address.toLowerCase()
);

// console.log("Mint logs for my wallet:", mintLogs);

const tokenIds = mintLogs.map(e => e.args.tokenId.toString());

// console.log("Minted token IDs:", tokenIds);

return tokenIds
}
catch(Err){
  console.error('Error:',Err)
}


}
getMyMintedTokenIds()

