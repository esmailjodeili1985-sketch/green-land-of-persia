import React, {useEffect, useMemo, useState} from 'react';
import {Alert, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {StatusBar as ExpoStatusBar} from 'expo-status-bar';
import {PROVINCES} from './src/data/provinces';
import {CROPS, EMPTY_PLOT, initialState, SaveState} from './src/game/game';

const SAVE_KEY = 'glp-save-v1';
const money = (n:number) => `${n.toLocaleString('fa-IR')} سکه`;

export default function App() {
  const [game, setGame] = useState<SaveState>(() => initialState());
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [tab, setTab] = useState<'farm'|'map'|'store'>('farm');
  const province = useMemo(() => PROVINCES.find(p => p.id === game.selectedProvince)!, [game.selectedProvince]);

  useEffect(() => { (async () => { try { const raw = await AsyncStorage.getItem(SAVE_KEY); if (raw) setGame(JSON.parse(raw)); } catch {} finally { setLoaded(true); } })(); }, []);
  useEffect(() => { if (loaded) AsyncStorage.setItem(SAVE_KEY, JSON.stringify(game)).catch(()=>{}); }, [game, loaded]);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);

  const plant = (index:number, crop:string) => {
    const info = CROPS[crop] ?? {growMs:50_000, reward:15, xp:7, seedCost:6};
    if (game.coins < info.seedCost) return Alert.alert('سکه کافی نیست', 'برای خرید بذر سکه بیشتری جمع کن.');
    setGame(g => ({...g, coins:g.coins-info.seedCost, plots:g.plots.map((p,i)=>i===index?{crop,plantedAt:Date.now(),readyAt:Date.now()+info.growMs}:p)}));
  };
  const harvest = (index:number) => {
    const plot = game.plots[index]; if (!plot.crop || !plot.readyAt || now < plot.readyAt) return;
    const info = CROPS[plot.crop] ?? {reward:15,xp:7};
    setGame(g => ({...g, coins:g.coins+info.reward, xp:g.xp+info.xp, inventory:{...g.inventory,[plot.crop!]: (g.inventory[plot.crop!]||0)+1}, plots:g.plots.map((p,i)=>i===index?{...EMPTY_PLOT}:p)}));
  };
  const unlock = (id:string) => {
    const target = PROVINCES.find(p=>p.id===id)!;
    if (game.unlocked.includes(id)) { setGame(g=>({...g,selectedProvince:id,plots:Array.from({length:9},()=>({...EMPTY_PLOT}))})); setTab('farm'); return; }
    if (!target.neighbors.some(n=>game.unlocked.includes(n))) return Alert.alert('استان قفل است','ابتدا یکی از استان‌های هم‌مرز را آزاد کن.');
    if (game.xp < 60) return Alert.alert('پیشرفت کافی نیست','برای آزادسازی استان جدید به ۶۰ امتیاز تجربه نیاز داری.');
    setGame(g=>({...g,selectedProvince:id,unlocked:[...g.unlocked,id],xp:g.xp-60,plots:Array.from({length:9},()=>({...EMPTY_PLOT}))})); setTab('farm');
  };
  const cropOptions = province.crops;
  const chooseCrop = (index:number) => Alert.alert('انتخاب بذر', `محصولات مناسب ${province.name}`, cropOptions.map(c=>({text:c,onPress:()=>plant(index,c)})).concat([{text:'لغو',style:'cancel'}]));

  if (!loaded) return <SafeAreaView style={styles.center}><Text style={styles.title}>در حال آماده‌سازی مزرعه…</Text></SafeAreaView>;
  return <SafeAreaView style={styles.safe}>
    <ExpoStatusBar style="dark"/><StatusBar barStyle="dark-content"/>
    <View style={styles.header}><View><Text style={styles.brand}>🌱 سرزمین سبز ایران</Text><Text style={styles.sub}>{province.name} · {province.climate}</Text></View><View style={styles.stats}><Text style={styles.stat}>🪙 {game.coins.toLocaleString('fa-IR')}</Text><Text style={styles.stat}>⭐ {game.xp.toLocaleString('fa-IR')} XP</Text></View></View>
    <View style={styles.tabs}>{(['farm','map','store'] as const).map(t=><Pressable key={t} onPress={()=>setTab(t)} style={[styles.tab,tab===t&&styles.activeTab]}><Text style={[styles.tabText,tab===t&&styles.activeTabText]}>{t==='farm'?'مزرعه':t==='map'?'نقشه ایران':'انبار'}</Text></Pressable>)}</View>
    {tab==='farm'&&<ScrollView contentContainerStyle={styles.content}><View style={styles.sky}><Text style={styles.landTitle}>مزرعه‌ی {province.name}</Text><Text style={styles.landHint}>زمین را لمس کن، بذر بکار و پس از رشد محصول را برداشت کن.</Text><View style={styles.plotGrid}>{game.plots.map((p,i)=>{const ready=!!p.crop&&!!p.readyAt&&now>=p.readyAt;const left=p.readyAt?Math.max(0,Math.ceil((p.readyAt-now)/1000)):0;return <Pressable key={i} onPress={()=>p.crop?(ready?harvest(i):Alert.alert('در حال رشد',`${p.crop} · ${left.toLocaleString('fa-IR')} ثانیه تا برداشت`)):chooseCrop(i)} style={[styles.plot,ready&&styles.readyPlot]}><Text style={styles.plotEmoji}>{!p.crop?'🟫':ready?'🌾':'🌱'}</Text><Text style={styles.plotText}>{!p.crop?'زمین خالی':ready?'برداشت کن':p.crop}</Text>{!!p.crop&&!ready&&<Text style={styles.timer}>{left.toLocaleString('fa-IR')} ثانیه</Text>}</Pressable>})}</View></View><View style={styles.tip}><Text style={styles.tipText}>💡 هر استان محصولات و اقلیم ویژه‌ی خودش را دارد. محصولات مناسب این منطقه: {province.crops.join('، ')}</Text></View></ScrollView>}
    {tab==='map'&&<ScrollView contentContainerStyle={styles.content}><Text style={styles.sectionTitle}>استان‌های ایران</Text><Text style={styles.muted}>استان‌های هم‌مرز با استان‌های آزادشده قابل بازکردن هستند. هزینه‌ی آزادسازی: ۶۰ XP.</Text><View style={styles.provinceGrid}>{PROVINCES.map(p=>{const open=game.unlocked.includes(p.id);const adjacent=p.neighbors.some(n=>game.unlocked.includes(n));return <Pressable key={p.id} onPress={()=>unlock(p.id)} style={[styles.province,open&&styles.provinceOpen,adjacent&&!open&&styles.provinceNear]}><Text style={styles.provinceName}>{open?'🟢':adjacent?'🔓':'🔒'} {p.name}</Text><Text style={styles.provinceCrops}>{p.crops.slice(0,2).join('، ')}</Text></Pressable>})}</View></ScrollView>}
    {tab==='store'&&<ScrollView contentContainerStyle={styles.content}><Text style={styles.sectionTitle}>انبار محصولات</Text><Text style={styles.muted}>محصولات برداشت‌شده‌ی مزرعه‌ی فعلی</Text>{Object.entries(game.inventory).length===0?<Text style={styles.empty}>هنوز محصولی برداشت نکرده‌ای.</Text>:Object.entries(game.inventory).map(([name,count])=><View key={name} style={styles.inventoryRow}><Text style={styles.inventoryName}>🌾 {name}</Text><Text style={styles.inventoryCount}>× {count.toLocaleString('fa-IR')}</Text></View>)}<Pressable style={styles.reset} onPress={()=>Alert.alert('شروع دوباره؟','تمام پیشرفت ذخیره‌شده پاک می‌شود.',[{text:'لغو',style:'cancel'},{text:'پاک کردن',style:'destructive',onPress:async()=>{await AsyncStorage.removeItem(SAVE_KEY);setGame(initialState());}}])}><Text style={styles.resetText}>پاک کردن ذخیره بازی</Text></Pressable></ScrollView>}
    <View style={styles.footer}><Text style={styles.footerText}>نسخه آزمایشی ۰.۱ · پیشرفت به‌صورت محلی ذخیره می‌شود</Text></View>
  </SafeAreaView>;
}

const styles=StyleSheet.create({safe:{flex:1,backgroundColor:'#f3f7e9'},center:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#f3f7e9'},header:{paddingHorizontal:18,paddingVertical:12,backgroundColor:'#fff',flexDirection:'row',justifyContent:'space-between',alignItems:'center'},brand:{fontSize:20,fontWeight:'900',color:'#245c32',textAlign:'right'},sub:{fontSize:12,color:'#647568',textAlign:'right',marginTop:3},stats:{alignItems:'flex-end'},stat:{fontWeight:'800',color:'#6a5724',fontSize:13,marginVertical:2},tabs:{flexDirection:'row',backgroundColor:'#e4ecd9',padding:6,gap:6},tab:{flex:1,padding:10,borderRadius:12,alignItems:'center'},activeTab:{backgroundColor:'#2f7b43'},tabText:{fontWeight:'800',color:'#47634a'},activeTabText:{color:'#fff'},content:{padding:14,paddingBottom:28},sky:{backgroundColor:'#d9edcf',borderRadius:20,padding:14,borderWidth:1,borderColor:'#b7d5a8'},landTitle:{fontSize:21,fontWeight:'900',color:'#275d32',textAlign:'center'},landHint:{fontSize:12,color:'#55745a',textAlign:'center',marginTop:5,marginBottom:14},plotGrid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:9},plot:{width:'30%',minHeight:105,backgroundColor:'#a8c77c',borderRadius:14,borderWidth:2,borderColor:'#7eaa5c',alignItems:'center',justifyContent:'center',padding:5},readyPlot:{backgroundColor:'#f1d889',borderColor:'#c99d38'},plotEmoji:{fontSize:27},plotText:{fontSize:12,fontWeight:'800',color:'#274b2b',marginTop:4},timer:{fontSize:10,color:'#365b3c',marginTop:3},tip:{marginTop:12,backgroundColor:'#fff8df',padding:12,borderRadius:12},tipText:{textAlign:'right',color:'#705c28',fontSize:12,lineHeight:20},sectionTitle:{fontSize:20,fontWeight:'900',color:'#245c32',textAlign:'right',marginBottom:6},muted:{textAlign:'right',color:'#6d7b6b',fontSize:12,lineHeight:20,marginBottom:12},provinceGrid:{flexDirection:'row',flexWrap:'wrap',gap:8,justifyContent:'space-between'},province:{width:'48%',padding:10,borderRadius:12,backgroundColor:'#e8e9e5',borderWidth:1,borderColor:'#d0d3ca'},provinceOpen:{backgroundColor:'#d8efd9',borderColor:'#79b47e'},provinceNear:{backgroundColor:'#fff0c9',borderColor:'#d6b75b'},provinceName:{fontWeight:'800',color:'#304b35',textAlign:'right',fontSize:12},provinceCrops:{color:'#718071',textAlign:'right',fontSize:10,marginTop:5},empty:{textAlign:'center',padding:28,color:'#7a8777'},inventoryRow:{flexDirection:'row',justifyContent:'space-between',backgroundColor:'#fff',padding:14,borderRadius:12,marginBottom:7},inventoryName:{fontWeight:'800',color:'#315a36'},inventoryCount:{fontWeight:'900',color:'#8a6a23'},reset:{marginTop:20,padding:12,borderRadius:10,backgroundColor:'#f7e4e1',alignItems:'center'},resetText:{color:'#a03d32',fontWeight:'800'},footer:{padding:8,alignItems:'center',backgroundColor:'#fff'},footerText:{fontSize:10,color:'#8a9788'},title:{fontSize:18,fontWeight:'800'}});
