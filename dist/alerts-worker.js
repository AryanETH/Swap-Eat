self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const destination=new URL('./#notifications',self.registration.scope);
  event.waitUntil((async()=>{
    const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const match=clients.find(client=>client.url.startsWith(self.registration.scope));
    if(match){
      await match.navigate(destination.href);
      await match.focus();
    }else await self.clients.openWindow(destination.href);
  })());
});
