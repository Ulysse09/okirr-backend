import { createPublicClient,http } from "viem";

export const rpcClient = createPublicClient({
  transport:http('https://aeneid.storyrpc.io'),
  chainId:'aeneid'
});