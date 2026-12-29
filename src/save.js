import {Preferences} from '@capacitor/preferences';
import {dump,load} from './state.js';
const K='sofrello';let t=0,last='';
export async function restore(known){try{const {value}=await Preferences.get({key:K});if(value){last=value;return load(value,known)}}catch{}return false}
export async function flush(){clearTimeout(t);t=0;const v=dump();if(v===last)return true;try{await Preferences.set({key:K,value:v});last=v;return true}catch{return false}}
export function save(){clearTimeout(t);t=setTimeout(flush,250)}
export async function erase(){clearTimeout(t);last='';try{await Preferences.remove({key:K});return true}catch{return false}}
