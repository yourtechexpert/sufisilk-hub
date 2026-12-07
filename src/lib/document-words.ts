import { minorMoney } from "./registers";
const small=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const tens=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function words(n:number):string {
 if(n<20)return small[n]??"zero";
 if(n<100)return `${tens[Math.floor(n/10)]}${n%10?`-${words(n%10)}`:""}`;
 const units:[[number,string],[number,string],[number,string],[number,string]]=[[10000000,"crore"],[100000,"lakh"],[1000,"thousand"],[100,"hundred"]];
 for(const [size,name] of units)if(n>=size)return `${words(Math.floor(n/size))} ${name}${n%size?` ${words(n%size)}`:""}`;
 throw new Error("Unsupported amount");
}
export function amountInWords(minor:number):string {
 minorMoney.parse(minor);const rupees=Math.floor(minor/100),paise=minor%100;
 const text=`${words(rupees)} ${rupees===1?"rupee":"rupees"}${paise?` and ${words(paise)} ${paise===1?"paisa":"paise"}`:""} only`;
 return text.charAt(0).toUpperCase()+text.slice(1);
}
