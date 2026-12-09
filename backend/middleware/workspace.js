import crypto from 'node:crypto';

export function ownerId(req){return req.session.ownerId}
export function requireCsrf(req,res,next){const a=Buffer.from(req.session.csrf||''),b=Buffer.from(req.get('X-CSRF-Token')||'');if(!a.length||a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(403).json({error:'Refresh the page and try again.'});next()}
export function asyncHandler(handler){return(req,res,next)=>Promise.resolve(handler(req,res,next)).catch(next)}
export function errors(err,req,res,next){console.error(err);if(res.headersSent)return next(err);res.status(err.status||500).json({error:err.status?err.message:'The request could not be completed.'})}
