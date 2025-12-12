const express = require('express');
const multer = require('multer');
const cors = require('cors');
const lighthouse = require('@lighthouse-web3/sdk')
const fs = require('fs')
const crypto =require("crypto")
const {client} = require('./utils/storyProtocol.mjs')
const {getMyMintedTokenIds} = require('./utils/fetchTokenIds.mjs')

const {configDotenv}=require("dotenv")



const app = express() ;

app.use(cors());
configDotenv();


const upload = multer({ dest: 'uploads/' })



app.post('/api/upload', upload.single('file'),async (req,res)=> {
  const file = req.file;
  const filePath = req.file.path;
  const fileName = req.file.originalname
  const description = req.body.description
  // const title = req.body.title
  const apiKey = process.env.LIGHTHOUSE_API_KEY

  let fileCid,fileUrl,ipMetadataCid,ipMetadataUrl,ipMetadataHash,nftMetadataHash,nftMetadataURI,nftMetadataCid

  
  
  if (!file) return res.status(400).json({error:'No file uploaded'});
  
  const ext = req.file.originalname.split(".").pop().toLowerCase();
  const allowed = ["png","jpg","gif","webp","mp4","mp3"];
  if (!allowed.includes(ext)) return res.status(400).json({ error: "Invalid type" });
    
  try {
    const result = await lighthouse.upload(filePath, apiKey)
    fileCid = result.data.Hash;
    fileUrl = `https://gateway.lighthouse.storage/ipfs/${fileCid}/${req.file.originalname}`
    
    console.log('Lightouse file upload success:',result,fileCid)   
    fs.unlinkSync(filePath)
  }
  catch (error){
    console.error('Lighthouse upload error :',error)
    res.status(500).json({error:'File Upload Error'});
  }
  
  try{
    const ipMetadata = {name : fileName ,ipfileCid:fileCid,ipFileUrl:fileUrl}
    const upload = await lighthouse.uploadText(JSON.stringify(ipMetadata),apiKey)
    ipMetadataCid = upload.data.Hash ;
    ipMetadataUrl = `https://gateway.lighthouse.storage/ipfs/${ipMetadataCid}`

    ipMetadataHash = '0x' + crypto.createHash("sha256")
      .update(JSON.stringify(ipMetadataCid))
      .digest("hex"); 


    console.log('Lightouse ipMetadata upload success:',upload,'ipMetaCid:',ipMetadataCid,'ipMetaUrl:',ipMetadataUrl,'ipMetadataHash:',ipMetadataHash)
  }
  catch(err){
    console.error('Lighthouse ipMetadata upload err:  ',err)
    res.status(500).json({error:'Metadata upload Error'})
  }

  //mint nftMedata on lighhouse ipfs 
  try {
    const nftMetadata = {
    name: fileName,
    description: description,
    image: fileUrl,
  };
    const uploadNft = await lighthouse.uploadText(JSON.stringify(nftMetadata),apiKey)
    nftMetadataCid = uploadNft.data.Hash;
    nftMetadataURI =  `https://gateway.lighthouse.storage/ipfs/${nftMetadataCid}`
    
    nftMetadataHash = '0x' + crypto.createHash("sha256")
    .update(JSON.stringify(nftMetadataCid))
    .digest("hex"); 
    
    
  console.log('Lightouse nftMetadata upload success:',uploadNft,'nftMetaCid:',nftMetadataCid,'nftMetaUrl:',nftMetadataURI,'nftMetadataHash :',nftMetadataHash)

  }
  catch(err) {
    console.error('Lighthouse nftMetadata upload err:  ',err)
    res.status(500).json({error:'Metadata upload Error'})
  } 
  
  // ip registration on the story protocol
  
  try{
  const response = await client.ipAsset.registerIpAsset({
    nft: {
      type: "mint",
      spgNftContract:process.env.NFT_ADDRESS,
    },
    ipMetadata: {
      ipMetadataURI: ipMetadataUrl,
      ipMetadataHash: ipMetadataHash,
      nftMetadataURI: nftMetadataURI,
      nftMetadataHash: nftMetadataHash,
    },
  });

   console.log(
    `Root IPA created at transaction hash ${response.txHash}, IPA ID: ${response.ipId}`
  );
  console.log(
    `View on the explorer: https://aeneid.explorer.story.foundation/ipa/${response.ipId}`
  );
  res.status(200).json({success:true,message:'IP registered',link:`https://aeneid.explorer.story.foundation/ipa/${response.ipId}`})
}
catch(err){
  console.error('Story registration err:  ',err)
  res.status(500).json({error:'Story registration Error'})
}


    
})

async function getToken(){
  const tokenIds = await getMyMintedTokenIds()
  console.log('tokenId:',tokenIds)

}

 

getToken()
 
app.listen(3000, ()=> console.log("running on 3000"))