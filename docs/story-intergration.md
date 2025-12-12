## Intergration to-dos
# 1.Upload file (e.g. to IPFS / Lighthouse) 
→ get file CID.
# 2.Build metadata JSON with fields required by IP Asset standard
 (title, description, media link, creators, etc.) — include file CID inside. turn this to clean markup 
# 3.Upload metadata JSON 
(to IPFS or host somewhere).
# 4.Compute hash of metadata JSON. 
# 5.Call registerIpAsset() from Story SDK with: 
NFT config + ipMetadata (URI + hash) + nftMetadata (URI + hash).