import React,{useRef,useState} from 'react';
import {Text} from 'react-native';
import {Button,Card,Field,Notice,useUI} from '@/components/ui';
import {useSession} from '@/src/auth/SessionProvider';
import {publicApi} from '@/src/services/api';
import {authError} from '@/src/auth/contract';

export function AccountEmailVerification(){
 const {user}=useSession(),ui=useUI();
 const [open,setOpen]=useState(false),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const submitting=useRef(false);
 const send=async(confirm:boolean)=>{
  if(submitting.current||!user)return;
  setError('');setNotice('');
  if(confirm&&!/^[a-f0-9]{64}$/i.test(code.trim())){setError('Confira o código recebido por e-mail.');return;}
  submitting.current=true;setBusy(true);
  try{
   if(confirm){await publicApi.post('/auth/verify-email',{token:code.trim()});setCode('');setNotice('E-mail confirmado.');}
   else{await publicApi.post('/auth/request-verification',{email:user.email});setNotice('Se a conta for elegível, você receberá um código por e-mail.');}
  }catch(e){setError(authError(e));}finally{submitting.current=false;setBusy(false);}
 };
 if(!user)return null;
 return <Card>
  <Button label="Confirmação de e-mail" variant="ghost" icon="mail-outline" disabled={busy} onPress={()=>{setOpen(v=>!v);setError('');setNotice('');setCode('');}}/>
  {open&&<>
   <Text style={ui.text}>{user.email}</Text>
   <Button label="Enviar código" variant="secondary" disabled={busy} onPress={()=>void send(false)}/>
   <Field label="Código recebido" autoCapitalize="none" autoCorrect={false} value={code} onChangeText={setCode} maxLength={64} editable={!busy}/>
   <Button label="Confirmar e-mail" busy={busy} disabled={code.trim().length!==64} onPress={()=>void send(true)}/>
   {!!notice&&<Notice text={notice}/>}
   {!!error&&<Notice error text={error}/>}
  </>}
 </Card>;
}
