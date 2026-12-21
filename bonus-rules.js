const bonusRules=(()=>{
 // One welcome draw shared by the first free case and future promo activation.
 // On a miss the case falls back to the ordinary free pool.
 const welcomeAmounts=Object.freeze([12.5,25])
 function welcome(ticket){
  if(!Number.isInteger(ticket)||ticket<0||ticket>=10)throw new RangeError('Invalid welcome ticket')
  return ticket<4?welcomeAmounts[0]:ticket===4?welcomeAmounts[1]:0
 }
 // Preview only. The server must issue the ticket and atomically mark a
 // shared attempt used for both codes and the first free case, even on a miss.
 function promo(code,used,ticket){
  if(used||!['TYLEN','DROP'].includes(code)||!Number.isInteger(ticket)||ticket<0||ticket>=10)return null
  return {used:true,amount:welcome(ticket)}
 }
 return Object.freeze({welcome,welcomeAmounts,promo})
})()
