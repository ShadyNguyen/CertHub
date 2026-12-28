import 'reflect-metadata';
import {pathToFileURL} from 'node:url';
import {Module,Controller,All,Req,Res} from '@nestjs/common';
import {NestFactory} from '@nestjs/core';
import {createPg,initialize} from './database.mjs';
import {createHandler} from './service.mjs';
export async function launch(db,port=8080){
 await initialize(db);const handle=createHandler(db);
 class ApiController{async dispatch(req,res){return handle(req,res)}}
 Controller('api')(ApiController);
 All('{*path}')(ApiController.prototype,'dispatch',Object.getOwnPropertyDescriptor(ApiController.prototype,'dispatch'));
 Req()(ApiController.prototype,'dispatch',0);Res()(ApiController.prototype,'dispatch',1);
 class AppModule{};Module({controllers:[ApiController]})(AppModule);
 const app=await NestFactory.create(AppModule,{bodyParser:false,logger:['error','warn','log']});
 app.use((req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');next()});
 await app.listen(port,'127.0.0.1');return app;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const db=createPg();
 try{const app=await launch(db,Number(process.env.PORT||8080));console.log('CertHub NestJS API: '+await app.getUrl());const stop=async()=>{await app.close();await db.close();process.exit(0)};process.once('SIGINT',stop);process.once('SIGTERM',stop)}catch(e){console.error(e);await db.close();process.exit(1)}
}
