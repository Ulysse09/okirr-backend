import { StoryClient } from "@story-protocol/core-sdk";
import {privateKeyToAccount} from 'viem/accounts'
import {http} from 'viem'

let client = null;
let account = null;

  try{
    const privateKey =process.env.WALLET_PRIVATE_KEY
    account = privateKeyToAccount(privateKey)
    
    const config = {
      account: account,
      transport:http('https://aeneid.storyrpc.io'),
      chainId:"aeneid"
    }
    
    client =  StoryClient.newClient(config)
    // console.log('Client :',client)
  
  } catch (error){
    console.error('Failed to initialize:',error.message)

}
  export {client,account}

