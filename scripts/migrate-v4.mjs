// Optional local one-time migration from a v4 SQLite file to a fresh v5 database.
import {DatabaseSync} from 'node:sqlite';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
import {createPg,initialize} from '../api/database.mjs';
const file=process.argv[2]&&resolve(process.argv[2]);
if(!file||!existsSync(file)){console.error('Usage: node --env-file=.env scripts/migrate-v4.mjs PATH_TO_V4_SQLITE');process.exit(1)}
const old=new DatabaseSync(file,{readOnly:true}),db=createPg();
try{
 await initialize(db);
 await db.tx(async tx=>{
  await tx.query('SELECT pg_advisory_xact_lock(843027)');
  if(Number((await tx.query('SELECT count(*) AS n FROM users')).rows[0].n)!==0)throw new Error('Target PostgreSQL already contains users. Use a fresh database to avoid overwriting accounts.');
  const types={
   questions:['id','cert_id','topic','sort','json'],
   users:['id','email','name','password_hash','role','created_at'],
   progress:['user_id','json','updated_at'],
   answers:['user_id','question_id','choice','correct','updated_at'],
   quiz_history:['id','user_id','label','mode','correct','total','duration','created_at','result']
  };
  for(const [table,cols] of Object.entries(types)){
   const rows=old.prepare('SELECT '+cols.join(',')+' FROM '+table).all(),params=cols.map((_,i)=>'$'+(i+1)).join(',');
   for(const row of rows){
    const values=cols.map(k=>table==='answers'&&k==='correct'?!!row[k]:row[k]);
    await tx.query('INSERT INTO '+table+'('+cols.join(',')+') VALUES('+params+')'+(table==='questions'?' ON CONFLICT(id) DO NOTHING':''),values);
   }
   console.log(table+': '+rows.length+' source rows processed');
  }
 });
 console.log('Migration completed. Sessions were not copied; sign in again.');
}catch(e){console.error('Migration failed; transaction rolled back:',e.message);process.exitCode=1}
finally{old.close();await db.close()}
