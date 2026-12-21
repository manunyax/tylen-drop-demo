// Run from the project with Node and sharp after replacing the wallpaper.
// Keep this work out of the WebView, including on orientation changes.
const sharp=require('sharp')
const path=require('node:path')
const file=name=>path.resolve(__dirname,'..','wallpapers',name+'.webp')
async function bake(source,target,width,screenWidth){
 const {data,info}=await sharp(file(source)).resize({width}).removeAlpha()
  .blur(14*width/screenWidth).raw().toBuffer({resolveWithObject:true})
 // Match the glass overlay (#030b2075) and the existing 80% saturation in sRGB.
 const tint=[3,11,32]
 const shade=.213*tint[0]+.715*tint[1]+.072*tint[2]
 for(let i=0;i<data.length;i+=3){
  const light=.213*data[i]+.715*data[i+1]+.072*data[i+2]
  for(let c=0;c<3;c++){
   const base=.8*data[i+c]+.2*light
   const overlay=.8*tint[c]+.2*shade
   data[i+c]=Math.round((138*base+117*overlay)/255)
  }
 }
 const result=await sharp(data,{raw:info}).webp({lossless:true,effort:6}).toFile(file(target))
 console.log(target,result.width,result.height,result.size)
}
Promise.all([bake('tale','glass-menu',108,393),bake('tale-wide','glass-menu-wide',384,1440)])
 .catch(error=>{console.error(error);process.exitCode=1})
