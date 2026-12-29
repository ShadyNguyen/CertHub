// Shared, intentionally simplified interactive learning models. No real infrastructure is modified.
const Studio=(()=>{
const T=(vi,en)=>({vi,en});
function units(c,version='v2'){
 if(c.curriculum)return c.curriculum.lessons.map(l=>({...l,detailed:true,checks:l.checks||[],supplement:!l[version]?.length}));
 return c.lessons.map((l,i)=>({...l,id:'topic-'+i,topic:i,checks:c.questions.filter(q=>q.topic===i).map(q=>q.id),detailed:false}));
}
function concepts(c,u){
 if(u.detailed||u.task){
  const vi=u.body.vi.split('\n'),en=u.body.en.split('\n');
  return Array.from({length:Math.max(vi.length,en.length)},(_,i)=>T(vi[i]?.trim()||'',en[i]?.trim()||'')).filter(x=>x.vi||x.en);
 }
 const qs=u.checks.map(id=>c.questions.find(q=>q.id===id)).filter(Boolean);
 return [u.body,...qs.map(q=>({...q.explanation,question:q.question}))];
}
function points(text,lang){
 return [...new Intl.Segmenter(lang,{granularity:'sentence'}).segment(text)].map(({segment})=>segment.trim()).filter(Boolean);
}
function labBlocks(text){
 const blocks=[];
 for(const line of text.split('\n')){
  const type=/^(CREATE|USE|SHOW|SELECT|INSERT|DELETE|DESCRIBE|EXPLAIN)\s/.test(line)?'SQL':
   /^(docker |PowerShell: )/.test(line)?'PowerShell':
   /^(tenant_id,|\d+,\d{4}-)/.test(line)?'CSV':'';
  const value=line.replace(/^PowerShell: /,'');
  const previous=blocks.at(-1);
  if(previous?.type===type)previous.text+='\n'+value;
  else blocks.push({type,text:value});
 }
 return blocks;
}
const diagrams={
 clickhouse:{
  'topic-0':[['Truy vấn theo khách','Filter by tenant'],['Thu hẹp theo thời gian','Narrow by time'],['Đọc granule phù hợp','Read matching granules']],
  'topic-1':[['Mã khách hàng','Tenant ID'],['Dictionary tra khóa','Dictionary lookup'],['Tên khách hoặc Unknown','Name or Unknown']],
  'topic-2':[['Tệp CSV / TSV','CSV / TSV input'],['Bảng staging','Staging table'],['Chuẩn hóa → events','Normalize → events']],
  'topic-3':[['Tệp Parquet trên S3','Parquet on S3'],['Chọn cột và lọc dòng','Select and filter'],['Nạp vào MergeTree','Load into MergeTree']],
  'topic-4':[['Lọc tenant','Filter tenant'],['Gom theo phút','Group by minute'],['Đếm và tính độ trễ','Count and measure latency']],
  'topic-5':[['INSERT vào events','INSERT into events'],['View xử lý từng block mới','View processes each new block'],['Bảng đích lưu kết quả','Target stores results']],
  'topic-6':[['Điều kiện truy vấn','Query predicate'],['EXPLAIN kiểm tra chỉ mục','Inspect indexes with EXPLAIN'],['So sánh granule được đọc','Compare granules read']],
  'topic-7':[['Đếm dòng cần xóa','Count matching rows'],['DELETE theo điều kiện','DELETE with a filter'],['SELECT xác minh','Verify with SELECT']],
  'topic-8':[['Hạn ngạch cũ 100','Old quota 100'],['Cập nhật lên 180','Update to 180'],['Đọc lại, xác nhận 180','Read and verify 180']],
  'topic-9':[['Nạp sự kiện','Load events'],['Tính số dòng và trung bình','Count and average'],['Thêm lượt mới rồi đối chiếu','Insert again and reconcile']]
 },
 ccna:{
  devices:[['Máy trạm gửi gói','Client sends a packet'],['Switch chuyển tiếp frame','Switch forwards a frame'],['Router chọn next hop','Router selects next hop']],
  vlan:[['Máy cắm vào access port','Host connects to access port'],['Switch gán vào VLAN','Switch assigns VLAN'],['Kiểm tra bằng show vlan','Verify with show vlan']],
  dhcp:[['DHCP Discover','DHCP Discover'],['DHCP Offer','DHCP Offer'],['DHCP Request','DHCP Request'],['DHCP ACK','DHCP ACK']],
  'route-table':[['Địa chỉ đích','Destination address'],['So khớp tiền tố dài nhất','Match longest prefix'],['Chọn next hop','Choose next hop']]
 },
 security:{
  'sy0801-1-1':[['Ngăn truy cập trái phép','Prevent unauthorized access'],['Phát hiện ngoại lệ','Detect exceptions'],['Ứng phó và khôi phục','Respond and recover']],
  'sy0801-1-2':[['Đánh giá và phê duyệt','Assess and approve'],['Kiểm thử thay đổi','Test the change'],['Triển khai và xác minh','Deploy and verify']],
  'sy0801-4-7':[['Xác minh sự cố','Validate the incident'],['Khoanh vùng tác động','Contain impact'],['Khôi phục và rút kinh nghiệm','Recover and review']]
 },
 networkplus:{
  'topic-0':[['Ứng dụng gửi dữ liệu','Application sends data'],['TCP hoặc UDP vận chuyển','TCP or UDP transports data'],['Tầng vật lý truyền bit','Physical layer transmits bits']],
  'topic-1':[['Thiết bị vào mạng qua AP','Device joins through an AP'],['Switch chuyển frame trong LAN','Switch forwards frames within the LAN'],['Router nối các mạng IP','Router connects IP networks']]
 },
 cysa:{
  'topic-0':[['Log từ nhiều nguồn','Logs from multiple sources'],['Chuẩn hóa và đối chiếu','Normalize and correlate'],['Đánh giá cảnh báo','Triage the alert']],
  'topic-1':[['Dấu hiệu quan sát được','Observable indicator'],['Kiểm tra ngữ cảnh','Check context'],['Xác định có cần chuyển cấp','Decide whether to escalate']]
 }
};
function diagram(c,u){return diagrams[c.id]?.[u.id]}
function kind(c,u){
 if(c.id==='security'&&u.detailed){
 const map={'sy0801-1-1':'policy','sy0801-1-2':'process','sy0801-1-3':'security','sy0801-2-1':'decision','sy0801-2-2':'decision','sy0801-2-3':'security','sy0801-2-4':'policy','sy0801-2-5':'monitor','sy0801-2-6':'security','sy0801-3-1':'cloud','sy0801-3-2':'packet','sy0801-3-3':'policy','sy0801-3-4':'monitor','sy0801-4-1':'security','sy0801-4-2':'decision','sy0801-4-3':'monitor','sy0801-4-4':'monitor','sy0801-4-5':'cloud','sy0801-4-6':'policy','sy0801-4-7':'process','sy0801-4-8':'monitor','sy0801-5-1':'process','sy0801-5-2':'decision','sy0801-5-3':'policy','sy0801-5-4':'policy','sy0801-5-5':'monitor','sy0801-5-6':'process'};
 return map[u.id]||'decision';
 }
 if(c.id==='ccna'){
 const map={devices:'packet',cabling:'link',transport:'transport',ipv4:'subnet',vlsm:'subnet',ipv6:'ipv6',clients:'dhcp','wireless-rf':'wifi',virtualization:'cloud','mac-switching':'packet',vlan:'packet',trunk:'packet',intervlan:'packet',discovery:'packet',etherchannel:'link',stp:'stp','stp-guard':'stp','wlan-architecture':'wifi','wlan-security':'wifi','device-management':'policy',troubleshooting:'packet','route-table':'routes',static4:'routes',static6:'ipv6',ospfv2:'ospf','ospf-broadcast':'ospf',ospfv3:'ospf',fhrp:'fhrp',nat:'nat',ntp:'clock',dhcp:'dhcp',dns:'dns',snmp:'monitor',syslog:'monitor',qos:'qos',files:'policy','security-concepts':'policy',aaa:'policy',vpn:'packet',acl:'acl','snooping-dai':'security','port-security':'security',automation:'terraform','ai-network':'decision','rest-json':'api',ansible:'terminal',integration:'packet'};
 return map[u.id]||'decision';
 }
 const n=u.topic||0;
 if(c.category==='Cloud'){
 const plans={az900:['cloud','cloud','policy','cost'],aws:['cloud','cloud','policy','cost'],az104:['policy','cloud','cloud','monitor'],az305:['policy','cloud','cloud','cloud'],awssaa:['policy','cloud','cloud','cloud'],awsdva:['cloud','api','cloud','monitor'],'gcp-ace':['policy','cloud','cloud','monitor'],'gcp-pca':['cloud','cloud','policy','monitor']};
 return (plans[c.id]||['cloud','cloud','policy','monitor'])[n%4];
 }
 if(c.category==='Networking')return (c.id==='ccnp'?['packet','stp','routes','monitor']:['transport','packet','dhcp','monitor'])[n%4];
 if(c.category==='Security')return (c.id==='cysa'?['monitor','monitor','decision','monitor']:c.id==='cissp'?['decision','security','policy','monitor']:c.id==='sc900'?['policy','policy','monitor','decision']:['decision','policy','acl','monitor'])[n%4];
 if(c.category==='Linux')return c.id==='rhce'?'ansible':n===1?'permissions':'terminal';
 if(c.category==='DevOps')return c.id==='terraform'?'terraform':n===3?'monitor':'kube';
 if(c.category==='Data')return c.id==='pl300'?'bi':'sql';
 if(c.category==='IT Management')return 'process';
 return 'decision';
}
function render(c,u,st,helper){
 const {tr,esc,val}=helper, k=kind(c,u);
 const get=(key,def)=>st[key]===undefined?def:st[key];
 const action=(vi,en,key,value,cls='secondary')=>'<button class="btn '+cls+'" data-action="studio-sim-action" data-key="'+esc(key)+'" data-value="'+esc(value)+'">'+tr(vi,en)+'</button>';
 const chooser=(vi,en,key,defaultValue,options)=>'<div class="sim-field"><label>'+tr(vi,en)+'</label><select data-studio-param="'+esc(key)+'" aria-label="'+tr(vi,en)+'">'+options.map(([value,v,e])=>'<option value="'+esc(value)+'" '+(String(get(key,defaultValue))===String(value)?'selected':'')+'>'+tr(v,e??v)+'</option>').join('')+'</select></div>';
 const textbox=(vi,en,key,def,type='text')=>'<div class="sim-field"><label>'+tr(vi,en)+'</label><input type="'+type+'" data-studio-input="'+esc(key)+'" aria-label="'+tr(vi,en)+'" value="'+esc(get(key,def))+'"></div>';
 const node=(name,detail='',status='')=>'<div class="net-node '+status+'"><strong>'+esc(name)+'</strong>'+(detail?'<span>'+esc(detail)+'</span>':'')+'</div>';
 const wire=(ok=true,label='')=>'<div class="net-wire '+(ok?'on':'off')+'"><span>'+esc(label)+'</span><i></i></div>';
 const flow=(...parts)=>'<div class="network-flow">'+parts.join('')+'</div>';
 const result=(ok,v,e,v2,e2)=>'<div class="sim-result '+(ok===null?'neutral':ok?'good':'bad')+'"><strong>'+tr(v,e)+'</strong><p>'+tr(v2,e2)+'</p></div>';
 const shell=(vi,en,sv,se,content)=>'<div class="sim-workbench"><div class="sim-title"><div><h3>'+tr(vi,en)+'</h3><p>'+tr(sv,se)+'</p></div><span class="chip blue">'+tr('Mô hình học tập','Learning model')+'</span></div>'+content+'</div>';
 const num=(val,min,max)=>Math.max(min,Math.min(max,Number(val)||min));
 if(k==='subnet'){
  const ip=String(get('ip','192.168.10.130')),prefix=num(get('prefix',26),8,30),a=ip.split('.').map(Number),valid=a.length===4&&a.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=255&&/^\d{1,3}$/.test(ip.split('.')[i]));
  const toIp=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.');
  let out='';
  if(valid){
   const int=((a[0]*16777216+a[1]*65536+a[2]*256+a[3])>>>0),mask=(2**32-2**(32-prefix))>>>0,network=(int&mask)>>>0,bcast=(network+2**(32-prefix)-1)>>>0;
   let bits=a.map(x=>x.toString(2).padStart(8,'0')).join('');
   out='<div class="bit-grid">'+[...bits].map((b,i)=>'<span class="'+(i<prefix?'network-bit':'host-bit')+'">'+b+'</span>').join('')+'</div><div class="bit-legend"><span><i class="net-legend"></i>'+tr('Phần mạng','Network bits')+'</span><span><i class="host-legend"></i>'+tr('Phần host','Host bits')+'</span></div><div class="sim-metrics">'+[['Network',toIp(network)],['Broadcast',toIp(bcast)],[tr('Host đầu','First host'),toIp(network+1)],[tr('Host cuối','Last host'),toIp(bcast-1)],[tr('Host dùng được','Usable hosts'),2**(32-prefix)-2],['Mask',toIp(mask)]].map(([l,v])=>'<div><small>'+l+'</small><b>'+v+'</b></div>').join('')+'</div><div class="sim-controls">'+textbox('Thử nhập network address','Try the network address','guess','')+action('Kiểm tra','Check','check','1','')+'</div>'+(get('check','')?result(String(get('guess','')).trim()===toIp(network),String(get('guess','')).trim()===toIp(network)?'Đúng rồi':'Chưa đúng','Check result','Thực hiện AND giữa IP và subnet mask để xác định địa chỉ mạng.','AND the IP address with the subnet mask to find the network address.'):'')
  }else out=result(false,'IP chưa hợp lệ','Invalid IP','Nhập địa chỉ gồm bốn octet từ 0 đến 255.','Enter four octets from 0 to 255.');
  return shell('Subnetting tương tác','Interactive subnetting','Đổi địa chỉ và prefix để xem bit mạng, broadcast và dải host.','Change the address and prefix to inspect the network bits, broadcast and host range.','<div class="sim-controls">'+textbox('IPv4','IPv4','ip','192.168.10.130')+chooser('CIDR prefix','CIDR prefix','prefix',26,Array.from({length:23},(_,i)=>[i+8,'/'+(i+8)]))+action('Tính subnet','Calculate','calculate','1','')+'</div>'+out);
 }
 if(k==='ipv6'){
  const input=String(get('address','2001:db8:10::1')).toLowerCase();
  const parts=input.split('::');let groups=[],valid=parts.length<=2&&/^[:0-9a-f]+$/.test(input);
  if(valid){
   if(parts.length===1)groups=input.split(':');
   else{const left=parts[0]?parts[0].split(':'):[],right=parts[1]?parts[1].split(':'):[];if(left.length+right.length>=8)valid=false;else groups=[...left,...Array(8-left.length-right.length).fill('0'),...right]}
   valid=valid&&groups.length===8&&groups.every(g=>/^[0-9a-f]{1,4}$/.test(g));
  }
  let expanded=valid?groups.map(g=>g.padStart(4,'0')):[],first=valid?parseInt(expanded[0],16):0;
  let type=(first&0xffc0)===0xfe80?'Link-local':(first&0xfe00)===0xfc00?'Unique local':(first&0xff00)===0xff00?'Multicast':(first&0xe000)===0x2000?'Global unicast':'Other / special';
  return shell('Khám phá IPv6','IPv6 explorer','Mở rộng ký hiệu :: thành tám nhóm và nhận diện loại địa chỉ.','Expand :: into eight groups and classify the address.','<div class="sim-controls">'+textbox('Địa chỉ IPv6','IPv6 address','address','2001:db8:10::1')+action('Phân tích','Analyze','run','1','')+'</div>'+(valid?'<div class="ipv6-blocks">'+expanded.map((g,i)=>'<div class="'+(i<4?'net-part':'host-part')+'">'+g+'</div>').join('')+'</div><p class="sim-caption">128 bits · 8 × 16 bits · '+tr('Màu xanh minh họa prefix /64','Blue illustrates a /64 prefix')+'</p>'+result(true,type,type,'Địa chỉ mở rộng: '+expanded.join(':'),'Expanded address: '+expanded.join(':')):result(false,'Địa chỉ không hợp lệ','Invalid address','Hãy kiểm tra số nhóm hex và chỉ dùng :: một lần.','Check the hexadecimal groups and use :: only once.')));
 }
 if(k==='packet'){
  let a=get('source','10'),b=get('dest','20'),trunk=get('trunk','yes')==='yes',routing=get('routing','yes')==='yes',same=a===b,allowed=trunk&&(same||routing),why=!trunk?T('Trunk không mang VLAN yêu cầu.','The trunk does not carry the required VLAN.'):!same&&!routing?T('Khác VLAN cần thiết bị Layer 3 định tuyến.','Different VLANs require Layer 3 routing.'):same?T('Switch chuyển frame trong VLAN được phép.','The switch forwards frames in the permitted VLAN.'):T('Gateway nhận packet và định tuyến sang VLAN đích.','The gateway routes the packet to the destination VLAN.');
  return shell('Đường đi của gói tin','Packet path','Thay đổi VLAN, trunk và định tuyến để quan sát lưu lượng bị chặn ở đâu.','Adjust VLANs, trunk and routing to see where traffic is blocked.','<div class="sim-controls">'+chooser('VLAN nguồn','Source VLAN','source','10',[['10','VLAN 10'],['20','VLAN 20']])+chooser('VLAN đích','Destination VLAN','dest','20',[['10','VLAN 10'],['20','VLAN 20']])+chooser('Trunk mang VLAN','Trunk allows VLAN','trunk','yes',[['yes','Có','Yes'],['no','Không','No']])+chooser('IP routing','IP routing','routing','yes',[['yes','Bật','Enabled'],['no','Tắt','Disabled']])+'</div>'+flow(node('PC-A','VLAN '+a,'active'),wire(true,'Ethernet'),node('SW1','Access'),wire(trunk,'802.1Q'),node(same?'SW2':'L3 Gateway',same?'MAC table':'IP route',!same&&!routing?'fault':trunk?'active':''),wire(allowed),node('PC-B','VLAN '+b,allowed?'active':'fault'))+result(allowed,allowed?'Packet đến đích':'Packet bị chặn',allowed?'Packet delivered':'Packet blocked',why.vi,why.en));
 }
 if(k==='routes'){
  const destination=get('target','10.10.5.7');const routes=[['10.10.5.0/24','R3','10.0.13.2',110,24],['10.10.0.0/16','R2','10.0.12.2',1,16],['10.0.0.0/8','R1','10.0.11.2',20,8],['0.0.0.0/0','ISP','198.51.100.1',1,0]];
  const matches=(dest,r)=>r[4]===0||dest.split('.').slice(0,r[4]/8).join('.')===r[0].split('/')[0].split('.').slice(0,r[4]/8).join('.');
  let win=routes.find(r=>matches(destination,r));
  return shell('Router chọn next hop','Routing table explorer','Chọn IP đích. Prefix dài nhất thắng, không phải AD nhỏ nhất giữa các prefix khác nhau.','Choose a destination. The longest matching prefix wins, not the lowest AD across distinct prefixes.','<div class="sim-controls">'+chooser('Destination IP','Destination IP','target','10.10.5.7',[['10.10.5.7','10.10.5.7'],['10.10.8.20','10.10.8.20'],['10.50.1.1','10.50.1.1'],['8.8.8.8','8.8.8.8']])+'</div><div class="sim-table-wrap"><table class="sim-table"><thead><tr><th>Prefix</th><th>Next hop</th><th>AD</th><th>'+tr('Khớp?','Match?')+'</th></tr></thead><tbody>'+routes.map(r=>'<tr class="'+(r===win?'route-win':'')+'"><td>'+r[0]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+(r===win?'✓ '+tr('Được chọn','Selected'):matches(destination,r)?tr('Khớp','Match'):'—')+'</td></tr>').join('')+'</tbody></table></div>'+flow(node('Packet',destination),wire(true),node('Router','Longest prefix','active'),wire(true),node(win[1],win[2],'active'))+result(true,'Next hop: '+win[2],'Next hop: '+win[2],'Route '+win[0]+' là prefix khớp dài nhất.','Route '+win[0]+' is the longest matching prefix.'));
 }
 if(k==='ospf'){
  let area=get('area','0'),hello=get('hello','10'),net=get('network','p2p'),valid=area==='0'&&hello==='10';
  return shell('OSPF adjacency','OSPF adjacency','Thay thông số R2 để kiểm tra điều kiện hình thành láng giềng.','Change R2 parameters to inspect adjacency requirements.','<div class="sim-controls">'+chooser('R2 Area','R2 Area','area','0',[['0','Area 0'],['1','Area 1']])+chooser('R2 Hello timer','R2 Hello timer','hello','10',[['10','10 s'],['30','30 s']])+chooser('Network type','Network type','network','p2p',[['p2p','Point-to-point'],['broadcast','Broadcast']])+'</div>'+flow(node('R1','Area 0 · Hello 10s','active'),wire(valid,valid?'HELLO ⇄ HELLO':'Mismatch'),node('R2','Area '+area+' · '+hello+'s',valid?'active':'fault'))+result(valid,valid?'Neighbor FULL':'Không tạo adjacency',valid?'Neighbor FULL':'Adjacency fails',valid?(net==='broadcast'?'Trong mạng broadcast còn có bầu DR/BDR.':'Link point-to-point không cần DR/BDR.'):'Area hoặc hello timer không khớp. Kiểm tra show ip ospf interface.',valid?(net==='broadcast'?'A broadcast network also elects DR/BDR.':'Point-to-point links need no DR/BDR.'):'Area or hello timers differ. Inspect show ip ospf interface.'));
 }
 if(k==='dhcp'){
  let remote=get('server','remote')==='remote',relay=get('relay','yes')==='yes',step=num(get('step',0),0,4),blocked=remote&&!relay,done=step===4&&!blocked;
  const stages=['Discover','Offer','Request','ACK'];
  return shell('DHCP DORA','DHCP DORA','Bước qua từng thông điệp; thử tắt relay khi server nằm ngoài subnet.','Step through each message; disable relay with an off-subnet server.','<div class="sim-controls">'+chooser('Vị trí DHCP server','DHCP server location','server','remote',[['local','Cùng subnet','Same subnet'],['remote','Khác subnet','Different subnet']])+chooser('DHCP relay','DHCP relay','relay','yes',[['yes','Bật','Enabled'],['no','Tắt','Disabled']])+'</div>'+flow(node('Client',done?'192.168.10.20/24':'0.0.0.0','active'),wire(step>0,'Broadcast'),node('Router',remote?(relay?'Relay on':'Relay off'):'Local LAN',blocked?'fault':''),wire(!blocked&&step>0),node('DHCP Server','Lease pool',!blocked&&step>0?'active':''))+'<div class="dora-steps">'+stages.map((s,i)=>'<span class="'+(i<step&&!blocked?'complete':i===step?'current':'')+'">'+s+'</span>').join('')+'</div><div class="action-row">'+action('Gửi thông điệp tiếp','Send next message','step',blocked?1:Math.min(step+1,4),'')+action('Làm lại','Reset','step',0)+'</div>'+result(blocked&&step>0?false:done?true:null,blocked&&step>0?'Discover không đến server':done?'Đã cấp địa chỉ':'Chưa cấp lease',blocked&&step>0?'Discover cannot reach server':done?'Address assigned':'Lease pending',blocked?'Broadcast ban đầu không đi qua router khi thiếu relay.':done?'Client nhận IP, subnet, gateway và DNS.':'Bấm gửi để theo dõi quá trình DORA.',blocked?'Initial broadcast does not cross a router without relay.':done?'The client receives IP, mask, gateway and DNS.':'Send each message to follow DORA.'));
 }
 if(k==='nat'){
  let mode=get('mode','pat'),n=num(get('hosts',3),1,4),cols=Array.from({length:n},(_,i)=>({inside:'192.168.10.'+(10+i)+':'+(51000+i),outside:mode==='pat'?'198.51.100.1:'+(40000+i):mode==='pool'?'198.51.100.'+(20+i):i===0?'198.51.100.10':'—'}));
  return shell('Bảng dịch NAT/PAT','NAT/PAT translation table','So sánh ánh xạ tĩnh, pool địa chỉ và overload.','Compare static mappings, address pools and overload.','<div class="sim-controls">'+chooser('Kiểu NAT','NAT type','mode','pat',[['pat','PAT overload'],['pool','Dynamic pool'],['static','Static mapping']])+chooser('Số host gửi','Sending hosts','hosts',3,[[1,'1'],[2,'2'],[3,'3'],[4,'4']])+'</div>'+flow(node('LAN','192.168.10.0/24'),wire(true),node('NAT Router',mode.toUpperCase(),'active'),wire(true),node('WAN','198.51.100.0/24'))+'<div class="sim-table-wrap"><table class="sim-table"><thead><tr><th>Inside local</th><th>Inside global</th></tr></thead><tbody>'+cols.map(x=>'<tr><td>'+x.inside+'</td><td>'+x.outside+'</td></tr>').join('')+'</tbody></table></div>'+result(null,mode==='pat'?'Nhiều host dùng chung IP WAN':mode==='pool'?'Mỗi host cần IP trong pool':'Ánh xạ cố định một host',mode==='pat'?'Hosts share one WAN IP':mode==='pool'?'Each host needs a pool IP':'Fixed mapping for one host',mode==='pat'?'Cổng nguồn được dịch để phân biệt các luồng.':'Ví dụ này minh họa bảng dịch đơn giản, không phải mạng thật.',mode==='pat'?'Translated source ports distinguish flows.':'This is a simplified illustrative table, not a real network.'));
 }
 if(k==='acl'){
  let src=get('src','10'),port=get('port','443'),order=get('order','permit'),allowed=order==='permit'&&src==='10'&&port==='443';
  return shell('ACL: thử một packet','ACL packet evaluator','Thử traffic khác nhau và đổi thứ tự rule. First match quyết định.','Try traffic combinations and rule order. First match decides.','<div class="sim-controls">'+chooser('Source network','Source network','src','10',[['10','192.168.10.0/24'],['20','192.168.20.0/24']])+chooser('TCP destination port','TCP destination port','port','443',[['443','443 HTTPS'],['80','80 HTTP'],['22','22 SSH']])+chooser('Thứ tự ACL','ACL order','order','permit',[['permit','Permit trước','Permit first'],['deny','Deny trước','Deny first']])+'</div><div class="acl-list">'+(order==='permit'?['permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.20 eq 443','deny ip any any']:['deny ip any any','permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.20 eq 443']).map((r,i)=>'<div class="'+(i===(allowed||order==='deny'?0:1)?'rule-match':'')+'"><span>'+((i+1)*10)+'</span><code>'+r+'</code><b>'+(i===(allowed||order==='deny'?0:1)?'MATCH':'')+'</b></div>').join('')+'</div>'+flow(node('Client','192.168.'+src+'.10'),wire(true),node('ACL',allowed?'PERMIT':'DENY',allowed?'active':'fault'),wire(allowed),node('Server','TCP '+port,allowed?'active':'fault'))+result(allowed,allowed?'Được phép':'Bị từ chối',allowed?'Permitted':'Denied',allowed?'Rule permit khớp trước deny.':'Rule deny khớp trước, hoặc không có permit phù hợp.',''+(allowed?'The permit rule matches before deny.':'The deny rule matches first, or no permit matches.')));
 }
 if(k==='wifi'){
  let channels=[num(get('ap1',1),1,11),num(get('ap2',6),1,11),num(get('ap3',11),1,11)],overlap=channels.some((v,i)=>channels.some((w,j)=>j>i&&Math.abs(v-w)<5)),opts=Array.from({length:11},(_,i)=>[i+1,String(i+1)]);
  return shell('Thiết kế kênh Wi-Fi','Wi-Fi channel planning','Chọn kênh 2.4 GHz 20 MHz cho ba AP lân cận.','Select 2.4 GHz 20 MHz channels for three nearby APs.','<div class="sim-controls">'+channels.map((x,i)=>chooser('AP '+(i+1),'AP '+(i+1),'ap'+(i+1),[1,6,11][i],opts)).join('')+'</div><div class="wifi-spectrum"><div class="wifi-ticks">'+Array.from({length:11},(_,i)=>'<span>'+(i+1)+'</span>').join('')+'</div>'+channels.map((ch,i)=>'<div class="wifi-track"><div class="wifi-band band-'+i+'" style="left:'+Math.max(0,(ch-3)/11*100)+'%;width:'+Math.min(45,(13-ch)/11*100+18)+'%">AP '+(i+1)+' · CH '+ch+'</div></div>').join('')+'</div>'+result(!overlap,overlap?'Các kênh có thể chồng lấn':'Phân bổ ít chồng lấn',overlap?'Channels may overlap':'Low-overlap plan',overlap?'Chọn khoảng cách lớn hơn giữa các kênh.':'1, 6, 11 là bố trí phổ biến, phụ thuộc quy định địa phương.',overlap?'Choose greater separation between channels.':'1, 6 and 11 is a common plan, subject to local regulations.'));
 }
 if(k==='stp'){
  let root=get('root','S1'),down=get('down','none'),guard=get('guard','on')==='on',event=get('event','normal'),edges=[['S1','S2'],['S1','S3'],['S2','S3']],failed=down==='none'?null:down;
  let blocked=failed?null:edges.find(e=>!e.includes(root)).join('-');
  return shell('Spanning tree: đường dự phòng','Spanning tree paths','Mô hình tam giác đơn giản, chi phí link bằng nhau; chọn root và ngắt link.','Simplified equal-cost triangle: select a root and fail a link.','<div class="sim-controls">'+chooser('Root bridge','Root bridge','root','S1',[['S1','S1'],['S2','S2'],['S3','S3']])+chooser('Link lỗi','Failed link','down','none',[['none','Không','None'],...edges.map(e=>[e.join('-'),e.join(' – ')])])+chooser('BPDU Guard edge','BPDU Guard edge','guard','on',[['on','Bật','On'],['off','Tắt','Off']])+chooser('Sự kiện edge','Edge event','event','normal',[['normal','PC bình thường','Normal PC'],['bpdu','Nhận BPDU','BPDU received']])+'</div><div class="stp-diagram">'+['S1','S2','S3'].map(x=>node(x,x===root?'ROOT':'Non-root',x===root?'active':'')).join('')+'</div><div class="sim-table-wrap"><table class="sim-table"><tbody>'+edges.map(e=>{let label=e.join('-'),status=label===failed?'DOWN':label===blocked?'DISCARDING':'FORWARDING';return '<tr><td>'+e.join(' ↔ ')+'</td><td><span class="chip '+(status==='FORWARDING'?'green':status==='DOWN'?'red':'')+'">'+status+'</span></td></tr>'}).join('')+'</tbody></table></div>'+result(event==='bpdu'&&!guard?false:true,event==='bpdu'&&guard?'BPDU Guard: err-disabled':event==='bpdu'?'Edge không được bảo vệ':'Topology không có vòng lặp',event==='bpdu'&&guard?'BPDU Guard: err-disabled':event==='bpdu'?'Unprotected edge':'Loop-free topology','Đây là mô hình đơn giản cho ba switch bậc ngang: khi mất một link, đường dự phòng có thể chuyển sang forwarding.','This is a simplified three-switch model: when one link fails, the backup path may transition to forwarding.'));
 }
 if(k==='link'){
  const speed=get('speed','1000'),duplex=get('duplex','full'),remote=get('remote','full'),lacp=get('lacp','active'),mode=get('peer','active');
  const good=duplex===remote,formed=lacp==='active'||mode==='active';
  return shell('Link health & LACP','Link health & LACP','So sánh hai đầu Ethernet, kiểm tra lỗi duplex và thương lượng LACP.','Compare Ethernet endpoints, duplex faults and LACP negotiation.','<div class="sim-controls">'+chooser('Speed','Speed','speed','1000',[['100','100 Mbps'],['1000','1 Gbps']])+chooser('Switch A duplex','Switch A duplex','duplex','full',[['full','Full'],['half','Half']])+chooser('Switch B duplex','Switch B duplex','remote','full',[['full','Full'],['half','Half']])+chooser('LACP A','LACP A','lacp','active',[['active','Active'],['passive','Passive']])+chooser('LACP B','LACP B','peer','active',[['active','Active'],['passive','Passive']])+'</div>'+flow(node('SW-A',speed+' Mbps · '+duplex),wire(good,'Ethernet'),node('SW-B',remote,good?'active':'fault'))+'<pre class="sim-output">GigabitEthernet0/1\n  duplex: '+duplex+' / peer '+remote+'\n  input errors: '+(good?'0':'17 (illustrative)')+'\n  LACP bundle: '+(formed&&good?'formed':'not formed')+'</pre>'+result(good&&formed,good&&formed?'Link phù hợp':'Cần kiểm tra cấu hình',good&&formed?'Compatible link':'Configuration check needed',!good?'Duplex mismatch có thể gây lỗi.':!formed?'Passive/passive không chủ động thương lượng.':'Hai đầu tương thích với LACP hoạt động.',!good?'A duplex mismatch can cause errors.':!formed?'Passive/passive does not initiate negotiation.':'Compatible links can form an LACP bundle.'));
 }
 if(k==='fhrp'){
  let active=get('active','up')==='up';
  return shell('Gateway dự phòng','Gateway redundancy','Tắt router chính trong mô hình để xem host vẫn dùng virtual IP.','Fail the primary router to see the host still use the virtual IP.','<div class="sim-controls">'+chooser('R1','R1','active','up',[['up','Hoạt động','Up'],['down','Sự cố','Down']])+'</div>'+flow(node('Host','GW 192.168.10.254'),wire(true),node(active?'R1 Active':'R2 Active',active?'192.168.10.1':'192.168.10.2','active'),wire(true),node('Upstream','WAN'))+result(true,'Virtual IP không đổi','Virtual IP stays the same',active?'R1 active, R2 standby.':'R2 tiếp quản sau hội tụ; đường upstream cũng phải hoạt động.',active?'R1 active, R2 standby.':'R2 takes over after convergence; upstream reachability must also work.'));
 }
 if(k==='transport'){
  let protocol=get('protocol','tcp'),step=num(get('step',0),0,4);
  let phases=protocol==='tcp'?['SYN','SYN-ACK','ACK','DATA']:['DATAGRAM'];
  return shell('TCP và UDP','TCP and UDP','Quan sát bắt tay TCP so với gửi datagram UDP.','Compare the TCP handshake with UDP datagrams.','<div class="sim-controls">'+chooser('Protocol','Protocol','protocol','tcp',[['tcp','TCP'],['udp','UDP']])+'</div>'+flow(node('Client','Source port 51000'),wire(step>0,phases[Math.min(Math.max(0,step-1),phases.length-1)]),node('Server',protocol==='tcp'?'TCP':'UDP','active'))+'<div class="dora-steps">'+phases.map((p,i)=>'<span class="'+(i<step?'complete':'')+'">'+p+'</span>').join('')+'</div><div class="action-row">'+action('Gửi bước tiếp','Send next','step',Math.min(step+1,phases.length),'')+action('Làm lại','Reset','step',0)+'</div>'+result(null,protocol==='tcp'?'Luồng tin cậy':'Datagram',protocol==='tcp'?'Reliable byte stream':'Datagram',protocol==='tcp'?'TCP thiết lập kết nối trước khi truyền dữ liệu.':'UDP không có bắt tay và truyền lại tích hợp.',protocol==='tcp'?'TCP establishes a connection before data transfer.':'UDP has no built-in handshake or retransmission.'));
 }
 if(k==='dns'){
  let record=get('record','A');const records={A:'192.0.2.20',AAAA:'2001:db8::20',CNAME:'web.lab.example',MX:'10 mail.lab.example',PTR:'web.lab.example',NS:'ns1.lab.example'};
  return shell('Truy vấn DNS','DNS query explorer','Chọn loại bản ghi để xem phản hồi mô phỏng.','Choose a record type to inspect the illustrative response.','<div class="sim-controls">'+chooser('Record type','Record type','record','A',Object.keys(records).map(x=>[x,x]))+'</div>'+flow(node('Client','Query '+record),wire(true),node('Resolver','DNS','active'),wire(true),node('Authoritative','lab.example'))+'<pre class="sim-output">&gt; query '+record+' lab.example\nANSWER: '+record+' '+records[record]+'\nTTL: 300</pre>'+result(null,'Bản ghi '+record,'Record '+record,'Dữ liệu chỉ là ví dụ trong lab.','These are illustrative lab records.'));
 }
 if(k==='cloud'){
  const serviceSets=c.vendor==='Microsoft'?['Azure Virtual Machines','Azure App Service','Azure Blob Storage','Azure SQL Database']:c.vendor==='Amazon Web Services'?['Amazon EC2','AWS Lambda','Amazon S3','Amazon RDS']:c.vendor==='Google Cloud'?['Compute Engine','Cloud Run','Cloud Storage','Cloud SQL']:['Virtual machine','Managed app platform','Object storage','Managed database'];
  const cases=[T('Bạn cần quyền quản lý OS của máy chủ.','You need to manage the server operating system.'),T('Bạn muốn chạy ứng dụng/mã nhưng không quản lý máy chủ.','You want to run an application/code without managing servers.'),T('Hệ thống phải lưu ảnh và tài liệu dạng đối tượng.','The workload must store images and documents as objects.'),T('Bạn cần cơ sở dữ liệu quan hệ được quản lý.','You need a managed relational database.')];
  let scenario=num(get('scenario',0),0,3),choice=get('service',0),checked=String(get('checked','0'))==='1',ok=Number(choice)===scenario;
  return shell('Thiết kế kiến trúc cloud','Cloud architecture builder','Lựa chọn tầng dịch vụ phù hợp với yêu cầu công việc, không cần triển khai tài nguyên thật.','Choose a service that fits the workload without deploying real resources.','<div class="sim-controls">'+chooser('Yêu cầu','Requirement','scenario',0,cases.map((x,i)=>[i,x.vi,x.en]))+chooser('Dịch vụ','Service','service',0,serviceSets.map((s,i)=>[i,s]))+action('Kiểm tra lựa chọn','Evaluate','checked','1','')+'</div>'+flow(node('User','Client'),wire(true),node(serviceSets[Number(choice)]||serviceSets[0],'Cloud workload','active'),wire(true),node('Data / network','Managed resources'))+(checked?result(ok,ok?'Lựa chọn phù hợp':'Chưa phù hợp',ok?'Good fit':'Not the best fit',ok?'Dịch vụ đáp ứng yêu cầu trong mô hình này.':'Hãy đối chiếu yêu cầu với '+serviceSets[scenario]+'.',ok?'The service fits the stated requirement.':'Compare the requirement with '+serviceSets[scenario]+'.') :result(null,'Chọn kiến trúc để xem phản hồi','Choose an architecture to evaluate','Mô hình sử dụng dịch vụ đại diện, không phải báo giá hay bài deploy.','This uses representative services, not pricing or a real deployment.')));
 }
 if(k==='cost'){
  let hours=num(get('hours',120),0,744),count=num(get('instances',2),1,20),rate=num(get('rate',0.08),0.01,10),storage=num(get('storage',50),0,2000),total=hours*count*rate+storage*0.02;
  return shell('Ước tính chi phí tài nguyên','Resource cost estimator','Thay đổi thời gian chạy và số instance. Đơn giá minh họa, không phải giá nhà cung cấp.','Change hours and instance count. Illustrative rates, not provider prices.','<div class="sim-controls">'+textbox('Giờ/tháng','Hours/month','hours',120,'number')+textbox('Instances','Instances','instances',2,'number')+textbox('USD/giờ','USD/hour','rate',0.08,'number')+textbox('Storage GB','Storage GB','storage',50,'number')+action('Tính lại','Calculate','run','1','')+'</div><div class="sim-metrics"><div><small>Compute</small><b>$'+(hours*count*rate).toFixed(2)+'</b></div><div><small>Storage</small><b>$'+(storage*.02).toFixed(2)+'</b></div><div><small>'+tr('Tổng minh họa','Illustrative total')+'</small><b>$'+total.toFixed(2)+'</b></div></div>'+result(null,'Pay as you go','Pay as you go','Chi phí thực tế còn phụ thuộc region, SKU, mạng, thuế và chiết khấu.','Actual costs also depend on region, SKU, networking, taxes and discounts.'));
 }
 if(k==='policy'){
  let mfa=get('mfa','yes')==='yes',device=get('device','trusted')==='trusted',role=get('role','reader'),actionType=get('access','read'),allowed=mfa&&device&&(role==='admin'||actionType==='read');
  return shell('Kiểm soát truy cập','Access policy evaluator','Thử các tín hiệu danh tính, thiết bị và quyền để phân biệt authentication với authorization.','Test identity, device and role signals to distinguish authentication from authorization.','<div class="sim-controls">'+chooser('MFA','MFA','mfa','yes',[['yes','Đã xác thực','Verified'],['no','Chưa xác thực','Not verified']])+chooser('Thiết bị','Device','device','trusted',[['trusted','Trusted'],['untrusted','Untrusted']])+chooser('Role','Role','role','reader',[['reader','Reader'],['admin','Administrator']])+chooser('Hành động','Action','access','read',[['read','Đọc','Read'],['write','Sửa / ghi','Write']])+'</div>'+flow(node('Identity',mfa?'MFA ✓':'MFA ×',mfa?'active':'fault'),wire(mfa),node('Policy',device?'Trusted':'Untrusted',device?'active':'fault'),wire(mfa&&device),node('Resource',allowed?'ALLOW':'DENY',allowed?'active':'fault'))+result(allowed,allowed?'Cho phép truy cập':'Từ chối truy cập',allowed?'Access allowed':'Access denied',!mfa?'Thiếu MFA.':!device?'Thiết bị không đạt policy.':role==='reader'&&actionType==='write'?'Reader không được phép ghi.':'Điều kiện và quyền phù hợp.',!mfa?'MFA missing.':!device?'Device policy failed.':role==='reader'&&actionType==='write'?'Reader cannot write.':'Conditions and privileges match.'));
 }
 if(k==='security'){
  let trusted=get('trust','no')==='yes',message=get('message','offer'),mac=num(get('mac',2),1,4),limit=num(get('limit',1),1,3);
  let blocked=message==='offer'&&!trusted||mac>limit;
  return shell('Thử chính sách Layer 2','Layer 2 security policy','Thử DHCP snooping và port security bằng traffic giả lập.','Test DHCP snooping and port security with simulated traffic.','<div class="sim-controls">'+chooser('Port trusted','Port trusted','trust','no',[['no','Untrusted'],['yes','Trusted']])+chooser('DHCP message','DHCP message','message','offer',[['offer','Server OFFER'],['discover','Client DISCOVER']])+chooser('MAC đã thấy','MACs observed','mac',2,[[1,'1'],[2,'2'],[3,'3'],[4,'4']])+chooser('Giới hạn MAC','MAC limit','limit',1,[[1,'1'],[2,'2'],[3,'3']])+'</div>'+flow(node('Edge host',mac+' MACs'),wire(true),node('Switch',blocked?'DROP':'FORWARD',blocked?'fault':'active'),wire(!blocked),node('Network','VLAN 10'))+result(!blocked,blocked?'Bị chặn theo policy':'Traffic hợp lệ',blocked?'Blocked by policy':'Traffic allowed',message==='offer'&&!trusted?'Server OFFER từ port untrusted bị chặn.':mac>limit?'Số MAC vượt giới hạn.':'Không vi phạm quy tắc mô hình.',message==='offer'&&!trusted?'Server OFFER on an untrusted port is blocked.':mac>limit?'MAC count exceeds the limit.':'No modeled rule is violated.'));
 }
 if(k==='permissions'){
  let a=[num(get('owner',7),0,7),num(get('group',5),0,7),num(get('other',0),0,7)],flags=n=>[4,2,1].map((v,i)=>n&v?'rwx'[i]:'-').join('');
  return shell('Quyền Linux chmod','Linux permission calculator','Tự chọn octal cho owner, group và other để thấy quyền thực tế.','Choose octal digits and inspect owner, group and other permissions.','<div class="sim-controls">'+['Owner','Group','Other'].map((s,i)=>chooser(s,s,s.toLowerCase(),[7,5,0][i],Array.from({length:8},(_,j)=>[j,j+' ('+flags(j)+')']))).join('')+'</div><div class="permission-grid">'+a.map((x,i)=>'<div><small>'+['owner','group','other'][i]+'</small><b>'+flags(x)+'</b><span>'+x+'</span></div>').join('')+'</div><pre class="sim-output">$ chmod '+a.join('')+' report.txt\n$ ls -l report.txt\n-'+a.map(flags).join('')+' 1 alice team 4096 report.txt</pre>'+result(null,'chmod '+a.join(''),'chmod '+a.join(''),'r=4, w=2, x=1. Cộng bit cho từng nhóm.','r=4, w=2, x=1. Sum the bits for each group.'));
 }
 if(k==='kube'){
  let desired=num(get('desired',3),1,6),actual=num(get('actual',3),0,6),pods=Array.from({length:Math.max(desired,actual)},(_,i)=>'<div class="pod '+(i<actual?'ready':'missing')+'"><b>Pod '+(i+1)+'</b><small>'+(i<actual?'Running':'Pending / absent')+'</small></div>').join('');
  return shell('Kubernetes reconciliation','Kubernetes reconciliation','Điều chỉnh replica, mô phỏng một Pod lỗi và để controller khôi phục trạng thái.','Scale replicas, simulate a pod failure and reconcile desired state.','<div class="sim-controls">'+chooser('Desired replicas','Desired replicas','desired',3,[1,2,3,4,5,6].map(n=>[n,n]))+action('Mô phỏng Pod lỗi','Fail one pod','actual',Math.max(0,actual-1))+action('Reconcile','Reconcile','actual',desired,'')+'</div>'+flow(node('Deployment','desired '+desired,'active'),wire(true),node('ReplicaSet','actual '+actual,actual===desired?'active':'fault'))+'<div class="pods">'+pods+'</div>'+result(actual===desired,actual===desired?'Đã khớp trạng thái':'Chưa khớp trạng thái',actual===desired?'Desired state satisfied':'State differs','Controller cố duy trì '+desired+' replica; trạng thái thật đang có '+actual+'.','The controller aims to maintain '+desired+' replicas; actual state is '+actual+'.'));
 }
 if(k==='terraform'||k==='ansible'){
  let current=num(get('current',2),0,6),desired=num(get('desired',3),0,6),planned=get('planned','no')==='yes',diff=desired-current;
  return shell(k==='ansible'?'Trạng thái cấu hình Ansible':'Terraform plan/apply',k==='ansible'?'Ansible desired state':'Terraform plan/apply','Thay đổi trạng thái mong muốn rồi xem diff trước khi áp dụng. Không tạo tài nguyên thật.','Change desired state, inspect a diff, then apply. No real resources are created.','<div class="sim-controls">'+chooser('Desired resources','Desired resources','desired',3,[0,1,2,3,4,5,6].map(n=>[n,n]))+action('Xem thay đổi','Preview diff','planned','yes','')+(planned?action('Áp dụng mô phỏng','Apply simulation','current',desired):'')+'</div><div class="sim-metrics"><div><small>Actual</small><b>'+current+'</b></div><div><small>Desired</small><b>'+desired+'</b></div><div><small>Diff</small><b>'+ (diff>0?'+':'')+diff+'</b></div></div><pre class="sim-output">$ '+(k==='ansible'?'ansible-playbook site.yml --check':'terraform plan')+'\n'+(planned?'Plan: '+Math.max(0,diff)+' to add, '+Math.max(0,-diff)+' to remove.':'Preview the desired state.')+'</pre>'+result(diff===0,diff===0?'Không còn drift':'Có thay đổi cấu hình',diff===0?'No drift remains':'Configuration changes pending','Mô hình minh họa nguyên tắc desired state, diff và apply.','The model illustrates desired state, diffs and apply.'));
 }
 if(k==='sql'||k==='bi'){
  let region=get('region','all'),query=get('query','rows');
  const rows=[['Hanoi','Router',5,200],['Hanoi','Switch',3,100],['Da Nang','Router',2,200],['Ho Chi Minh','Switch',7,100],['Ho Chi Minh','Router',4,200]];
  let filtered=rows.filter(r=>region==='all'||r[0]===region),sum=filtered.reduce((s,r)=>s+r[2]*r[3],0);
  let groups=Object.entries(filtered.reduce((m,r)=>(m[r[0]]=(m[r[0]]||0)+r[2]*r[3],m),{}));
  return shell(k==='bi'?'Dashboard với bộ lọc dữ liệu':'SQL: lọc và tổng hợp',k==='bi'?'Dashboard data filters':'SQL filters and aggregation','Tương tác với một bảng dữ liệu mẫu, xem kết quả thay đổi theo bộ lọc.','Interact with a sample table and see how filters change results.','<div class="sim-controls">'+chooser('Region','Region','region','all',[['all','Tất cả','All'],...['Hanoi','Da Nang','Ho Chi Minh'].map(x=>[x,x])])+chooser('View','View','query','rows',[['rows','Rows'],['group','Group by region'],['sum','Total revenue']])+'</div>'+(k==='sql'?'<pre class="sim-output">SELECT '+(query==='rows'?'*':query==='group'?'region, SUM(qty * price)':'SUM(qty * price)')+' FROM Sales'+(region==='all'?'':" WHERE region = '"+region+"'")+(query==='group'?' GROUP BY region':'')+';</pre>':'')+'<div class="sim-metrics"><div><small>'+tr('Dòng khớp','Matching rows')+'</small><b>'+filtered.length+'</b></div><div><small>Revenue</small><b>'+sum.toLocaleString()+'</b></div></div>'+(query==='rows'?'<div class="sim-table-wrap"><table class="sim-table"><thead><tr><th>Region</th><th>Item</th><th>Qty</th><th>Price</th></tr></thead><tbody>'+filtered.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<div class="mini-chart">'+groups.map(([g,v])=>'<div><span>'+g+'</span><div><i style="width:'+Math.round(v/Math.max(...groups.map(x=>x[1]))*100)+'%"></i></div><b>'+v+'</b></div>').join('')+'</div>')+result(null,'Filter context','Filter context','Bộ lọc thay đổi tập dòng trước khi tổng hợp.','Filters alter the row set before aggregation.'));
 }
 if(k==='monitor'||k==='clock'||k==='qos'){
  if(k==='clock'){
   let offset=num(get('offset',45),0,300),sync=get('sync','no')==='yes';
   return shell('Đồng bộ thời gian','Time synchronization','Thay độ lệch đồng hồ rồi mô phỏng NTP synchronization.','Change a clock offset and simulate NTP synchronization.','<div class="sim-controls">'+chooser('Clock offset','Clock offset','offset',45,[[0,'0 s'],[15,'15 s'],[45,'45 s'],[120,'120 s'],[300,'300 s']])+action('Đồng bộ NTP','Sync NTP','sync','yes','')+action('Mô phỏng lệch giờ','Reset sync','sync','no')+'</div>'+flow(node('NTP Source','12:00:00','active'),wire(sync),node('Router',sync?'12:00:00':'12:'+String(Math.floor(offset/60)).padStart(2,'0')+':'+String(offset%60).padStart(2,'0'),sync?'active':'fault'))+result(sync,sync?'Đồng bộ':'Đồng hồ lệch',sync?'Synchronized':'Clock drift','Thời gian mô phỏng minh họa; NTP thực tế cần hội tụ và nguồn đáng tin.','Illustrative clock model; real NTP needs convergence and a trusted source.'));
  }
  if(k==='qos'){
   let method=get('method','shape'),rate=num(get('rate',10),1,20),load=18;
   return shell('QoS: shaping vs policing','QoS shaping vs policing','Thay ngưỡng tốc độ và quan sát lượng vượt ngưỡng.','Adjust rate limits and inspect excess traffic.','<div class="sim-controls">'+chooser('Rate limit','Rate limit','rate',10,[5,10,15,20].map(x=>[x,x+' Mbps']))+chooser('Method','Method','method','shape',[['shape','Shaping'],['police','Policing']])+'</div>'+flow(node('Traffic',load+' Mbps'),wire(true),node('QoS',method,'active'),wire(true),node('WAN',Math.min(rate,load)+' Mbps'))+'<div class="sim-metrics"><div><small>Forwarded</small><b>'+Math.min(rate,load)+'</b></div><div><small>'+(method==='shape'?'Buffered':'Dropped / remarked')+'</small><b>'+Math.max(0,load-rate)+'</b></div></div>'+result(null,method==='shape'?'Buffer và điều tiết':'Drop hoặc remark',method==='shape'?'Buffer and pace':'Drop or remark','Mô hình đơn giản hóa traffic trong một khoảng thời gian.','Simplified traffic model for a time interval.'));
  }
  let level=num(get('level',4),0,7);let messages=[[2,'SYSTEM','Critical condition'],[3,'LINK','Interface down'],[4,'AUTH','Login warning'],[6,'CONFIG','Config saved'],[7,'DEBUG','Packet detail']];
  return shell('Giám sát và phân loại log','Monitoring and event severity','Thay ngưỡng severity để lọc sự kiện; số thấp nghiêm trọng hơn.','Change the severity threshold; lower numbers are more severe.','<div class="sim-controls">'+chooser('Severity threshold','Severity threshold','level',4,Array.from({length:8},(_,i)=>[i,String(i)]))+'</div><div class="sim-table-wrap"><table class="sim-table"><thead><tr><th>Level</th><th>Category</th><th>Message</th></tr></thead><tbody>'+messages.filter(m=>m[0]<=level).map(m=>'<tr><td><span class="chip '+(m[0]<=3?'red':'blue')+'">'+m[0]+'</span></td><td>'+m[1]+'</td><td>'+m[2]+'</td></tr>').join('')+'</tbody></table></div>'+result(null,messages.filter(m=>m[0]<=level).length+' '+tr('sự kiện hiển thị','events shown'),messages.filter(m=>m[0]<=level).length+' events shown','Giữ log quan trọng và chọn ngưỡng phù hợp với nhu cầu giám sát.','Retain important logs and choose thresholds for monitoring needs.'));
 }
 if(k==='api'){
  let method=get('method','GET'),body=method==='GET'?'{"interfaces":[{"name":"g0/1","enabled":true}]}':method==='PATCH'?'{"description":"Lab uplink"}':method==='POST'?'{"id":"g0/2","created":true}':'{"deleted":true}';
  return shell('REST API playground','REST API playground','Chọn HTTP method để xem yêu cầu/phản hồi giả lập, không gọi API thật.','Select an HTTP method to inspect a simulated request and response, without real API calls.','<div class="sim-controls">'+chooser('HTTP method','HTTP method','method','GET',['GET','POST','PATCH','DELETE'].map(x=>[x,x]))+'</div><pre class="sim-output">'+method+' /api/interfaces/g0/1\nHTTP '+(method==='POST'?'201 Created':'200 OK')+'\nContent-Type: application/json\n\n'+esc(body)+'</pre>'+result(null,'CRUD operations','CRUD operations','GET đọc, POST thường tạo, PATCH cập nhật một phần, DELETE xóa tùy hợp đồng API.','GET reads, POST commonly creates, PATCH updates partially, and DELETE removes according to the API contract.'));
 }
 if(k==='process'){
  let scrum=c.id==='psm',caseNo=num(get('case',0),0,2),cases=scrum?[T('Nhóm cần kiểm tra tiến độ hướng tới Sprint Goal.','The team needs to inspect progress toward the Sprint Goal.'),T('Nhóm muốn cải thiện cách làm và chất lượng.','The team wants to improve its process and quality.'),T('Nhóm và stakeholder xem xét kết quả Sprint.','The team and stakeholders inspect the Sprint outcome.')]:[T('Dịch vụ email đang gián đoạn và cần khôi phục.','The email service is disrupted and needs restoration.'),T('Sự cố lặp lại, cần tìm nguyên nhân gốc.','An outage recurs and requires root-cause analysis.'),T('Đội muốn nâng cấp hệ thống có đánh giá rủi ro.','The team plans a system upgrade with risk assessment.')];
  let opts=scrum?['Daily Scrum','Sprint Retrospective','Sprint Review']:['Incident management','Problem management','Change enablement'],chosen=get('choice',0),ok=Number(chosen)===caseNo;
  return shell('Tình huống nghiệp vụ','Service management workshop','Chọn quy trình hoặc sự kiện phù hợp với tình huống.','Choose the process or event appropriate to the scenario.','<div class="sim-controls">'+chooser('Tình huống','Scenario','case',0,cases.map((x,i)=>[i,x.vi,x.en]))+chooser('Quy trình','Process','choice',0,opts.map((x,i)=>[i,x]))+action('Đánh giá','Evaluate','checked','1','')+'</div>'+flow(node('Situation','Scenario '+(caseNo+1)),wire(true),node(opts[Number(chosen)],'Decision','active'),wire(true),node('Outcome','Objective'))+(get('checked','0')==='1'?result(ok,ok?'Phù hợp':'Chưa phù hợp',ok?'Appropriate':'Not appropriate','Đối chiếu mục tiêu: '+opts[caseNo]+'.','Compare with the objective of '+opts[caseNo]+'.'):''));
 }
 if(k==='terminal'){
  let command=get('cmd',''),logs=st.logs||[],prompt='learner@lab:~$';
  return shell('Terminal sandbox','Terminal sandbox','Luyện các lệnh Linux trên mô hình giả lập, không thực thi trên hệ điều hành thật.','Practice Linux commands in an illustrative sandbox; no commands run on the actual OS.','<div class="terminal-box"><div class="terminal-toolbar"><span>● ● ●</span><b>Linux · sandbox</b></div><pre class="terminal-log">'+esc(logs.length?logs.join('\n'):'Welcome to CertHub Lab\nTry: pwd, ls, cat report.txt, chmod 640 report.txt, systemctl status sshd, systemctl start sshd')+'</pre><form id="studio-terminal-form" class="terminal-input"><span>'+prompt+'</span><input name="command" autocomplete="off" aria-label="Terminal command" value="'+esc(command)+'"><button class="btn" type="submit">'+tr('Chạy','Run')+'</button></form></div><div class="action-row" style="margin-top:10px">'+action('Reset terminal','Reset terminal','reset','1')+'</div>'+result(null,'Mục tiêu thực hành','Practice goal','Thử ls, thay quyền report.txt bằng chmod và xem lại ls -l; hoặc kiểm tra/khởi động sshd.','Try ls, change report.txt permissions and inspect ls -l; or check/start sshd.'));
 }
 const question=c.questions.find(q=>u.checks.includes(q.id));
 return shell('Tình huống vận dụng','Applied scenario','Suy nghĩ về tình huống, chọn phương án và nhận phản hồi.','Consider the scenario, select an option and get feedback.',question?'<div class="sim-case-question">'+val(question.question)+'</div><div class="sim-choice-list">'+question.options.map((o,i)=>'<button class="sim-choice '+(String(get('choice',''))===String(i)?'selected':'')+'" data-action="studio-sim-action" data-key="choice" data-value="'+i+'">'+val(o)+'</button>').join('')+'</div>'+(get('choice','')!==''?result(Number(get('choice',-1))===question.correct,Number(get('choice',-1))===question.correct?'Chính xác':'Xem lại kiến thức',Number(get('choice',-1))===question.correct?'Correct':'Review the concept',question.explanation.vi,question.explanation.en):''):'<p>'+val(u.body)+'</p>');
}
function terminalCommand(st,raw){
 let cmd=String(raw||'').trim().replace(/\s+/g,' '),logs=st.logs||[],mode=st.fileMode||'644',service=st.service||'inactive',reply='';
 if(!cmd)return;
 if(cmd==='pwd')reply='/home/learner';
 else if(cmd==='ls')reply='report.txt  notes/';
 else if(cmd==='ls -l'||cmd==='ls -la'){const perm=Array.from(mode).map(n=>[4,2,1].map((v,i)=>Number(n)&v?'rwx'[i]:'-').join('')).join('');reply='-'+perm+' 1 learner learner 120 report.txt\ndrwxr-xr-x 2 learner learner 4096 notes'}
 else if(cmd==='cat report.txt')reply='CertHub practice report — lab data only';
 else if(/^chmod [0-7]{3} report\.txt$/.test(cmd)){st.fileMode=cmd.split(' ')[1];reply='Permissions updated (simulated).'}
 else if(cmd==='systemctl status sshd')reply='sshd.service — OpenSSH server\nActive: '+service;
 else if(cmd==='systemctl start sshd'){st.service='active (running)';reply='Service started (simulated).'}
 else if(cmd==='systemctl stop sshd'){st.service='inactive';reply='Service stopped (simulated).'}
 else if(cmd==='help')reply='Supported: pwd, ls, ls -l, cat report.txt, chmod NNN report.txt, systemctl status/start/stop sshd, clear';
 else if(cmd==='clear'){st.logs=[];st.cmd='';return}
 else reply='Unsupported command in this learning sandbox. Type help.';
 st.logs=[...logs,'learner@lab:~$ '+cmd,reply].slice(-60);st.cmd='';
}
return {units,concepts,points,labBlocks,diagram,kind,render,terminalCommand};
})();
