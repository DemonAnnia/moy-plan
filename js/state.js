// Что сейчас открыто
import {iso,FIRST} from './utils.js';

export const st={tab:'today',day:iso(new Date()),from:'',list:'s5',wo:'A',open:''};
if(st.day<FIRST)st.day=FIRST;
st.from=st.day;
if(st.day>'2026-12-30')st.list=st.day<='2027-01-03'?'s2':'s3';
