import React, {useState, useEffect, useRef} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, SafeAreaView, TextInput, TouchableOpacity, FlatList, Image, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Video } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

/*
  SeñasApp - Single-file Expo React Native starter
  - Implements: onboarding, home, categories, search, video cards, detail player,
    favorites (persisted), simple practice mode (manual), profile settings,
    offline download (using FileSystem), admin stub.
  - NOTE: This is a starter / prototype. For production split into files,
    add navigation, backend, and accessibility improvements.
*/

// ---------- Sample dataset (20 fichas) ----------
const SAMPLE_DATA = [
  { id: 'lesco_0001', palabra: 'hola', categoria: 'saludos', descripcion: 'Saludo informal', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.0, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Hola — ¡Hola! ¿Cómo estás?', etiquetas: ['saludo','informal'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0002', palabra: 'gracias', categoria: 'saludos', descripcion: 'Expresar agradecimiento', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.5, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Gracias — Gracias por tu ayuda.', etiquetas: ['agradecimiento'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0003', palabra: 'por favor', categoria: 'saludos', descripcion: 'Pedir algo con cortesía', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 5.0, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Por favor — ¿Me pasas eso, por favor?', etiquetas: ['cortesía'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0004', palabra: 'sí', categoria: 'afirmaciones', descripcion: 'Afirmación', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 3.2, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Sí — Sí, estoy de acuerdo.', etiquetas: ['afirmación'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0005', palabra: 'no', categoria: 'negaciones', descripcion: 'Negación', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 3.0, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'No — No puedo asistir hoy.', etiquetas: ['negación'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0006', palabra: 'ayuda', categoria: 'emergencias', descripcion: 'Pedir auxilio', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.8, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Ayuda — Necesito ayuda, por favor.', etiquetas: ['emergencia'], dificultad: 2, fecha: '2025-10-31' },
  { id: 'lesco_0007', palabra: 'comida', categoria: 'alimentos', descripcion: 'Referirse a comida o alimento', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.2, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Comida — ¿Hay comida disponible?', etiquetas: ['alimentos'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0008', palabra: 'agua', categoria: 'alimentos', descripcion: 'Solicitar agua', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 3.8, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Agua — ¿Me das agua, por favor?', etiquetas: ['alimentos','bebida'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0009', palabra: 'familia', categoria: 'familia', descripcion: 'Hablar de la familia', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 5.5, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Familia — Mi familia vive cerca.', etiquetas: ['familia'], dificultad: 2, fecha: '2025-10-31' },
  { id: 'lesco_0010', palabra: 'amigo', categoria: 'personas', descripcion: 'Referirse a un amigo', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.0, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Amigo — Él es mi amigo.', etiquetas: ['personas','amistad'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0011', palabra: 'baño', categoria: 'ubicaciones', descripcion: 'Indicar el baño', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.3, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Baño — ¿Dónde está el baño?', etiquetas: ['ubicaciones'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0012', palabra: 'doctor', categoria: 'salud', descripcion: 'Referirse a un doctor o médico', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 5.0, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Doctor — Necesito ver al doctor.', etiquetas: ['salud'], dificultad: 2, fecha: '2025-10-31' },
  { id: 'lesco_0013', palabra: 'dolor', categoria: 'salud', descripcion: 'Expresar dolor', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.6, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Dolor — Me duele aquí.', etiquetas: ['salud'], dificultad: 2, fecha: '2025-10-31' },
  { id: 'lesco_0014', palabra: 'tengo hambre', categoria: 'alimentos', descripcion: 'Expresar hambre', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 5.2, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Tengo hambre — Quiero comer algo.', etiquetas: ['alimentos'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0015', palabra: 'te quiero', categoria: 'emociones', descripcion: 'Expresar afecto', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.5, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Te quiero — Te quiero mucho.', etiquetas: ['emociones'], dificultad: 2, fecha: '2025-10-31' },
  { id: 'lesco_0016', palabra: 'perdón', categoria: 'cortesía', descripcion: 'Pedir disculpas', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 3.9, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Perdón — Perdón por favor.', etiquetas: ['cortesía'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0017', palabra: 'trabajo', categoria: 'trabajo', descripcion: 'Referirse al trabajo o empleo', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.7, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Trabajo — Trabajo en la oficina.', etiquetas: ['trabajo'], dificultad: 2, fecha: '2025-10-31' },
  { id: 'lesco_0018', palabra: 'dinero', categoria: 'economía', descripcion: 'Hablar sobre dinero', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.4, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Dinero — ¿Cuánto cuesta?', etiquetas: ['compras'], dificultad: 2, fecha: '2025-10-31' },
  { id: 'lesco_0019', palabra: 'adiós', categoria: 'saludos', descripcion: 'Despedida', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.0, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Adiós — Hasta luego.', etiquetas: ['despedida'], dificultad: 1, fecha: '2025-10-31' },
  { id: 'lesco_0020', palabra: 'telefono', categoria: 'ubicaciones', descripcion: 'Pedir o hablar del teléfono', video_url: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4', duracion: 4.6, interprete: 'María Pérez', dialecto: 'LESCO', subtitulos: 'Teléfono — ¿Me das el teléfono, por favor?', etiquetas: ['ubicaciones'], dificultad: 1, fecha: '2025-10-31' }
];

const CATEGORIES = [...new Set(SAMPLE_DATA.map(d => d.categoria))];

export default function App(){
  const [screen, setScreen] = useState('onboarding'); // onboarding, home, category, detail, practice, profile, admin
  const [data, setData] = useState(SAMPLE_DATA);
  const [query, setQuery] = useState('');
  const [filtered, setFiltered] = useState(SAMPLE_DATA);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedFicha, setSelectedFicha] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [downloads, setDownloads] = useState({});
  const [loadingDownloads, setLoadingDownloads] = useState({});
  const [profile, setProfile] = useState({ dialecto: 'LESCO', interpretePref: 'María Pérez', subtitulos:true, speed:1.0 });

  // load persisted favorites & downloads
  useEffect(()=>{
    (async()=>{
      try{
        const fav = await AsyncStorage.getItem('@favoritos');
        const dl = await AsyncStorage.getItem('@descargas');
        if(fav) setFavorites(JSON.parse(fav));
        if(dl) setDownloads(JSON.parse(dl));
      }catch(e){ console.warn('init storage err', e); }
    })();
  },[]);

  useEffect(()=>{
    // simple search
    if(!query) setFiltered(data);
    else{
      const q = query.toLowerCase();
      setFiltered(data.filter(d=> d.palabra.toLowerCase().includes(q) || (d.subtitulos && d.subtitulos.toLowerCase().includes(q)) ));
    }
  },[query,data]);

  useEffect(()=>{
    if(selectedCategory){
      setFiltered(data.filter(d=> d.categoria === selectedCategory));
      setScreen('category');
    }
  },[selectedCategory]);

  // persist favorites and downloads
  useEffect(()=>{ AsyncStorage.setItem('@favoritos', JSON.stringify(favorites)); },[favorites]);
  useEffect(()=>{ AsyncStorage.setItem('@descargas', JSON.stringify(downloads)); },[downloads]);

  // ---------- helpers ----------
  const toggleFavorite = (id)=>{
    setFavorites(prev=> prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id]);
  };

  const downloadFicha = async (ficha) =>{
    // simple downloading using FileSystem; store localUri in downloads map
    if(downloads[ficha.id]){ Alert.alert('Descargado', 'Esta ficha ya está descargada offline.'); return; }
    try{
      setLoadingDownloads(prev=>({...prev,[ficha.id]:true}));
      const dir = FileSystem.documentDirectory + 'senas_offline/';
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      const localUri = dir + ficha.id + '.mp4';
      const { uri } = await FileSystem.downloadAsync(ficha.video_url, localUri);
      setDownloads(prev=> ({...prev,[ficha.id]:{ localUri, fecha: new Date().toISOString() }}));
      Alert.alert('Descargado', 'Ficha guardada offline.');
    }catch(e){ console.warn('download err', e); Alert.alert('Error', 'No se pudo descargar.'); }
    finally{ setLoadingDownloads(prev=>({...prev,[ficha.id]:false})); }
  };

  const openDetail = (ficha) =>{ setSelectedFicha(ficha); setScreen('detail'); };

  // practice mode simple sequence
  const startPractice = (list) =>{ setPracticeList(list); setPracticeIndex(0); setScreen('practice'); }
  const [practiceList, setPracticeList] = useState([]);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const markPractice = (ok)=>{
    // store result in local state; for now just advance
    if(practiceIndex+1 < practiceList.length) setPracticeIndex(practiceIndex+1);
    else { Alert.alert('Práctica', 'Has terminado la práctica.'); setScreen('home'); }
  };

  // ---------- UI pieces ----------
  const Header = ()=> (
    <View style={styles.header}>
      <TouchableOpacity onPress={()=> setScreen('profile')}><Text style={styles.headerBtn}>Perfil</Text></TouchableOpacity>
      <TextInput placeholder="Buscar..." value={query} onChangeText={setQuery} style={styles.search} />
      <TouchableOpacity onPress={()=> setScreen('admin')}><Text style={styles.headerBtn}>Admin</Text></TouchableOpacity>
    </View>
  );

  const VideoCard = ({item, onPress})=>{
    const isFav = favorites.includes(item.id);
    const isDownloaded = downloads[item.id];
    return (
      <TouchableOpacity style={styles.card} onPress={()=> onPress(item)}>
        <View style={styles.thumbPlaceholder}>
          <Video
            source={{ uri: item.video_url }}
            rate={1.0}
            volume={0.0}
            isMuted={true}
            resizeMode="cover"
            shouldPlay={false}
            style={{ width: '100%', height: '100%' }}
          />
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.cardTitle}>{item.palabra}</Text>
          <View style={{flexDirection:'row', alignItems:'center'}}>
            <TouchableOpacity onPress={()=> toggleFavorite(item.id)} style={{marginRight:12}}>
              <Text>{isFav ? '★' : '☆'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={()=> downloadFicha(item)} >
              <Text>{ loadingDownloads[item.id] ? '...' : (isDownloaded ? '⤓OK' : '⤓') }</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ---------- Screens ----------
  const OnboardingScreen = ()=> (
    <SafeAreaView style={styles.containerCenter}>
      <Text style={styles.logo}>Señas+</Text>
      <Text style={{marginTop:12}}>Aprende señas con videos cortos y prácticos.</Text>
      <TouchableOpacity style={styles.btnPrimary} onPress={()=> setScreen('home')}>
        <Text style={styles.btnText}>Entrar (LESCO por defecto)</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.btnSecondary,{marginTop:8}]} onPress={()=> { setProfile(p=>({...p, dialecto:'ASL'})); setScreen('home'); }}>
        <Text>Usar ASL (demo)</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );

  const HomeScreen = ()=> (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <Header />
      <ScrollView>
        <View style={{padding:12}}>
          <Text style={styles.sectionTitle}>Aprende hoy</Text>
          <FlatList horizontal data={data.slice(0,6)} keyExtractor={i=>i.id} renderItem={({item})=> (
            <TouchableOpacity style={styles.recoCard} onPress={()=> openDetail(item)}>
              <View style={styles.recoThumb} />
              <Text style={{marginTop:6}}>{item.palabra}</Text>
            </TouchableOpacity>
          )} />

          <Text style={[styles.sectionTitle,{marginTop:18}]}>Categorías</Text>
          <View style={{flexDirection:'row', flexWrap:'wrap'}}>
            {CATEGORIES.map(cat=> (
              <TouchableOpacity key={cat} style={styles.catChip} onPress={()=> setSelectedCategory(cat)}>
                <Text>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionTitle,{marginTop:18}]}>Resultados</Text>
          <FlatList data={filtered} keyExtractor={i=>i.id} renderItem={({item})=> (
            <VideoCard item={item} onPress={openDetail} />
          )} />

        </View>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity onPress={()=> { setPracticeList(data.slice(0,5)); setPracticeIndex(0); setScreen('practice'); }} style={styles.footerBtn}><Text>Práctica</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=> setScreen('home')} style={styles.footerBtn}><Text>Home</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=> setScreen('profile')} style={styles.footerBtn}><Text>Perfil</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  const CategoryScreen = ()=> (
    <SafeAreaView style={styles.container}>
      <Header />
      <View style={{padding:12}}>
        <TouchableOpacity onPress={()=> { setSelectedCategory(null); setScreen('home'); }}><Text style={{color:'#007AFF'}}>← Volver</Text></TouchableOpacity>
        <Text style={styles.sectionTitle}>{selectedCategory}</Text>
        <FlatList data={filtered} keyExtractor={i=>i.id} renderItem={({item})=> (
          <VideoCard item={item} onPress={openDetail} />
        )} />
      </View>
    </SafeAreaView>
  );

  const DetailScreen = ()=>{
    const videoRef = useRef(null);
    if(!selectedFicha) return null;
    const local = downloads[selectedFicha.id]?.localUri;
    return (
      <SafeAreaView style={styles.container}>
        <Header />
        <View style={{padding:12}}>
          <TouchableOpacity onPress={()=> setScreen('home')}><Text style={{color:'#007AFF'}}>← Volver</Text></TouchableOpacity>
          <View style={{height:420, marginTop:12, borderRadius:12, overflow:'hidden', backgroundColor:'#000'}}>
            <Video
              ref={videoRef}
              source={{ uri: local ? local : selectedFicha.video_url }}
              rate={profile.speed}
              volume={1.0}
              resizeMode="contain"
              shouldPlay
              useNativeControls
              style={{ width: '100%', height: '100%' }}
            />
          </View>
          <View style={{marginTop:12}}>
            <Text style={styles.cardTitle}>{selectedFicha.palabra}</Text>
            { profile.subtitulos && <Text style={styles.subtitulo}>{selectedFicha.subtitulos}</Text> }
            <View style={{flexDirection:'row', marginTop:12}}>
              <TouchableOpacity style={styles.btnOutline} onPress={()=> toggleFavorite(selectedFicha.id)}>
                <Text>Favorito</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnOutline,{marginLeft:8}]} onPress={()=> downloadFicha(selectedFicha)}>
                <Text>Descargar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnOutline,{marginLeft:8}]} onPress={()=> Alert.alert('Reportar','Gracias por tu reporte.')}>
                <Text>Reportar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  };

  const PracticeScreen = ()=>{
    const ficha = practiceList[practiceIndex];
    if(!ficha) return (
      <SafeAreaView style={styles.containerCenter}><Text>No hay fichas para practicar.</Text></SafeAreaView>
    );
    return (
      <SafeAreaView style={styles.container}>
        <Header />
        <View style={{padding:12}}>
          <Text style={styles.sectionTitle}>Práctica</Text>
          <Text>Ficha {practiceIndex+1} / {practiceList.length}</Text>
          <View style={{height:420, marginTop:12, borderRadius:12, overflow:'hidden', backgroundColor:'#000'}}>
            <Video source={{ uri: ficha.video_url }} rate={1.0} volume={1.0} resizeMode="contain" shouldPlay isLooping style={{ width: '100%', height: '100%' }} />
          </View>
          <Text style={{marginTop:12}}>{ficha.palabra} — {ficha.descripcion}</Text>
          <View style={{flexDirection:'row', marginTop:12}}>
            <TouchableOpacity style={styles.btnPrimary} onPress={()=> markPractice(true)}><Text style={styles.btnText}>Lo hice</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.btnSecondary,{marginLeft:8}]} onPress={()=> markPractice(false)}><Text>No salió</Text></TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  };

  const ProfileScreen = ()=> (
    <SafeAreaView style={styles.container}>
      <Header />
      <View style={{padding:12}}>
        <Text style={styles.sectionTitle}>Perfil</Text>
        <Text>Dialecto: {profile.dialecto}</Text>
        <Text>Intérprete: {profile.interpretePref}</Text>
        <View style={{flexDirection:'row', marginTop:12}}>
          <TouchableOpacity style={styles.btnOutline} onPress={()=> setProfile(p=>({...p, subtitulos: !p.subtitulos}))}><Text>{profile.subtitulos ? 'Subtítulos ON' : 'Subtítulos OFF'}</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.btnOutline,{marginLeft:8}]} onPress={async ()=>{ await AsyncStorage.clear(); setFavorites([]); setDownloads({}); Alert.alert('Datos','Storage limpiado (demo).'); }}><Text>Limpiar demo</Text></TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle,{marginTop:18}]}>Favoritos</Text>
        <FlatList data={data.filter(d=> favorites.includes(d.id))} keyExtractor={i=>i.id} renderItem={({item})=> (
          <TouchableOpacity onPress={()=> openDetail(item)} style={{paddingVertical:8}}>
            <Text>{item.palabra}</Text>
          </TouchableOpacity>
        )} />

        <Text style={[styles.sectionTitle,{marginTop:18}]}>Descargas</Text>
        <FlatList data={Object.keys(downloads).map(id=> ({...data.find(d=>d.id===id), local: downloads[id].localUri}))} keyExtractor={i=>i.id} renderItem={({item})=> (
          <View style={{paddingVertical:8}}>
            <Text>{item.palabra} — {item.local ? 'offline' : '—'}</Text>
          </View>
        )} />

      </View>
    </SafeAreaView>
  );

  const AdminScreen = ()=> (
    <SafeAreaView style={styles.container}>
      <Header />
      <View style={{padding:12}}>
        <Text style={styles.sectionTitle}>Admin (demo)</Text>
        <Text>Subir nuevas fichas y aprobar contenido (stub).</Text>
        <TouchableOpacity style={styles.btnPrimary} onPress={()=> Alert.alert('Admin','Funcionalidad de admin está deshabilitada en demo.') }><Text style={styles.btnText}>Subir ficha</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  // ---------- Router ----------
  let Render;
  switch(screen){
    case 'onboarding': Render = <OnboardingScreen/>; break;
    case 'home': Render = <HomeScreen/>; break;
    case 'category': Render = <CategoryScreen/>; break;
    case 'detail': Render = <DetailScreen/>; break;
    case 'practice': Render = <PracticeScreen/>; break;
    case 'profile': Render = <ProfileScreen/>; break;
    case 'admin': Render = <AdminScreen/>; break;
    default: Render = <HomeScreen/>;
  }

  return Render;
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#fff' },
  containerCenter:{ flex:1, alignItems:'center', justifyContent:'center', padding:20 },
  logo:{ fontSize:36, fontWeight:'700' },
  header:{ height:64, paddingHorizontal:12, flexDirection:'row', alignItems:'center', justifyContent:'space-between', backgroundColor:'#f4f4f4' },
  headerBtn:{ color:'#007AFF' },
  search:{ flex:1, marginHorizontal:12, backgroundColor:'#fff', paddingHorizontal:12, paddingVertical:8, borderRadius:8, borderWidth:1, borderColor:'#eee' },
  sectionTitle:{ fontSize:18, fontWeight:'600', marginBottom:8 },
  recoCard:{ width:120, marginRight:12, alignItems:'center' },
  recoThumb:{ width:100, height:160, backgroundColor:'#ddd', borderRadius:8 },
  catChip:{ backgroundColor:'#eee', padding:8, borderRadius:12, marginRight:8, marginBottom:8 },
  card:{ flexDirection:'row', marginBottom:12, backgroundColor:'#fafafa', borderRadius:8, overflow:'hidden' },
  thumbPlaceholder:{ width:120, height:160, backgroundColor:'#ddd' },
  cardFooter:{ flex:1, padding:12, justifyContent:'space-between' },
  cardTitle:{ fontSize:16, fontWeight:'600' },
  subtitulo:{ marginTop:8, color:'#333' },
  btnPrimary:{ backgroundColor:'#007AFF', padding:12, borderRadius:8, alignItems:'center', marginTop:12 },
  btnText:{ color:'#fff', fontWeight:'600' },
  btnSecondary:{ backgroundColor:'#eee', padding:12, borderRadius:8, alignItems:'center' },
  btnOutline:{ borderWidth:1, borderColor:'#ddd', padding:8, borderRadius:8 },
  footer:{ height:64, flexDirection:'row', justifyContent:'space-around', alignItems:'center', borderTopWidth:1, borderColor:'#eee' },
  footerBtn:{ alignItems:'center' }
});
