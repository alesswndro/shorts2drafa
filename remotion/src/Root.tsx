import {RX7, RX7_DURATION, CoverRX7} from './rx7/RX7';
import {Rx7Teste, RX7_TESTE_DURATION} from './rx7/Teste';
import {LajeWifi, LW_DURATION} from './lajewifi/LW';
import {MaeSabe, MS_DURATION} from './maesabe/MS';
import {Juro, JR_DURATION} from './juro/JR';
import {Aos18, A18_DURATION} from './aos18/A18';
import {CoverJR} from './juro/Cover';
import {CoverA18} from './aos18/Cover';
import {CoverACH} from './achar/Cover';
import {CoverCAS} from './casaco/Cover';
import {Achar, ACH_DURATION} from './achar/ACH';
import {Casaco_, CAS_DURATION} from './casaco/CAS';
import {Fome, FOME_DURATION} from './fome/FOME';
import {Engole, ENG_DURATION} from './engole/ENG';
import {VouAli, ALI_DURATION} from './vouali/ALI';
import {Comida, COM_DURATION} from './comida/COM';
import {NaVolta, NAV_DURATION} from './navolta/NAV';
import {CoverCOM} from './comida/Cover';
import {CoverNAV} from './navolta/Cover';
import {MeuTempo, MT_DURATION} from './meutempo/MT';
import {CoverMT} from './meutempo/Cover';
import {Repara, REP_DURATION} from './repara/REP';
import {CoverREP} from './repara/Cover';
import {CoverRX7Estudio} from './rx7/Cover';
import {Previa911} from './p911/Previa';
import {P911Teste, P911_TESTE_DURATION} from './p911/Teste';
import {P911, P911_DURATION} from './p911/P911';
import {Cover911} from './p911/Cover';
import {PreviaEA888} from './ea888/Previa';
import {PreviaCarros} from './ea888/PreviaCarros';
import {PreviaCarrosAP} from './ap/PreviaCarros';
import {CoverAP} from './ap/Cover';
import {DemoReportagem} from './longogol/Reportagem';
import {Abertura, ABERTURA_DUR, TesteMaterias} from './longogol/Abertura';
import {MOTION_DUR, TesteFotos, TesteMotion} from './longogol/Motion';
import {FotoCarro} from './longogol/Fotos';
import {PreviaAr} from './longogol/PreviaAr';
import {Bloco4, BLOCO4_DUR} from './longogol/Bloco4';
import {Bloco5, BLOCO5_DUR} from './longogol/Bloco5';
import {Bloco6, BLOCO6_DUR} from './longogol/Bloco6';
import {Bloco7, BLOCO7_DUR} from './longogol/Bloco7';
import {Bloco8, BLOCO8_DUR} from './longogol/Bloco8';
import {Bloco9, BLOCO9_DUR} from './longogol/Bloco9';
import {RESPIRO, Topico, TOPICO_DUR, TOPICOS} from './longogol/Topico';
import {Bloco10, BLOCO10_DUR} from './longogol/Bloco10';
import {CapaGol, CapaGol2} from './longogol/Capa';
import {CapaGolFoto} from './longogol/CapaFoto';
import {CapaGolCine, CapaGolRua} from './longogol/CapaCine';
import {parteDur, ParteTikTok} from './longogol/TikTok';
import {SHORT_AP_DUR, ShortAP} from './longogol/ShortAP';
import {TesteMapa} from './longogol/Mapa';
import {PreviaRaioXAP} from './ap/PreviaRaioX';
import {AP_DURATION, APVideo} from './ap/Video';
import {PreviaAP} from './ap/Previa';
import {CoverEA888} from './ea888/Cover';
import {EA888Video, EA888_DURATION} from './ea888/Video';
import {LogoPerfil, LogoPerfilBranco, LogoHorizontal, BannerYT, MarcaDagua, MarcaDaguaQuadrada} from './marca/Logo';
import {CardR6, BannerR6, CardRafa, BannerRafa, ELENCO_R6, ELENCO_RAFA} from './curso/Personagens';
import {CoverALI} from './vouali/Cover';
import {CoverENG} from './engole/Cover';
import {CoverFOME} from './fome/Cover';
import {CoverLW} from './lajewifi/Cover';
import {CoverTC} from './tochegando/Cover';
import {ToChegando, TC_DURATION} from './tochegando/TC';
import React from 'react';
import {Composition} from 'remotion';
import {L7, L7_DURATION, L7Preview, CoverL7} from './longo7/L7';
import {CastTest} from './CastTest';
import {BikeTest} from './BikeTest';
import {JetaoTest} from './JetaoTest';
import {Jetao1, JETAO1_DURATION} from './jetao1/Jetao1';
import {CoverJetao1} from './jetao1/Cover';
import {Uno, UNO_DURATION} from './uno/Uno';
import {CoverUno} from './uno/Cover';
import {Neide1, NEIDE_DURATION} from './neide/Neide';
import {CoverNeide} from './neide/Cover';
import {BlockTest} from './blocky/BlockTest';
import {R6Test} from './blocky/R6Test';
import {PoseTest} from './blocky/PoseTest';
import {LookTest} from './blocky/LookTest';
import {Cinco, CINCO_DURATION} from './cinco/Cinco';
import {CoverCinco} from './cinco/Cover';
import {Ep05, EP05_DURATION} from './ep05/Ep05';
import {CoverEp05} from './ep05/Cover';
import {Ep06, EP06_DURATION} from './ep06/Ep06';
import {CoverEp06} from './ep06/Cover';
import {Ep07, EP07_DURATION} from './ep07/Ep07';
import {CoverEp07} from './ep07/Cover';
import {Ep08, EP08_DURATION} from './ep08/Ep08';
import {CoverEp08} from './ep08/Cover';
import {Ep09, EP09_DURATION} from './ep09/Ep09';
import {CoverEp09} from './ep09/Cover';
import {Ep10, EP10_DURATION} from './ep10/Ep10';
import {CoverEp10} from './ep10/Cover';
import {Ep11, EP11_DURATION} from './ep11/Ep11';
import {CoverEp11} from './ep11/Cover';
export const Root: React.FC = () => (
  <>
    <Composition id="EP05" component={Ep05} durationInFrames={EP05_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EP05-capa-9x16" component={CoverEp05} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="EP05-capa-3x4" component={CoverEp05} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="EP06" component={Ep06} durationInFrames={EP06_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EP06-capa-9x16" component={CoverEp06} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="EP06-capa-3x4" component={CoverEp06} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="EP07" component={Ep07} durationInFrames={EP07_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EP07-capa-9x16" component={CoverEp07} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="EP07-capa-3x4" component={CoverEp07} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="EP08" component={Ep08} durationInFrames={EP08_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EP08-capa-9x16" component={CoverEp08} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="EP08-capa-3x4" component={CoverEp08} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="EP09" component={Ep09} durationInFrames={EP09_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EP09-capa-9x16" component={CoverEp09} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="EP09-capa-3x4" component={CoverEp09} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="EP10" component={Ep10} durationInFrames={EP10_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EP10-capa-9x16" component={CoverEp10} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="EP10-capa-3x4" component={CoverEp10} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="EP11" component={Ep11} durationInFrames={EP11_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EP11-capa-9x16" component={CoverEp11} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="EP11-capa-3x4" component={CoverEp11} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="JETAO1" component={Jetao1} durationInFrames={JETAO1_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="JETAO1-capa-9x16" component={CoverJetao1} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="JETAO1-capa-3x4" component={CoverJetao1} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="UNO" component={Uno} durationInFrames={UNO_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="UNO-capa-9x16" component={CoverUno} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="UNO-capa-3x4" component={CoverUno} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="NEIDE" component={Neide1} durationInFrames={NEIDE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="NEIDE-capa-9x16" component={CoverNeide} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="NEIDE-capa-3x4" component={CoverNeide} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="CINCO" component={Cinco} durationInFrames={CINCO_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="TC-capa-9x16" component={CoverTC} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="TC-capa-3x4" component={CoverTC} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="LW-capa-9x16" component={CoverLW} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="LW-capa-3x4" component={CoverLW} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="JR-capa-9x16" component={CoverJR} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="JR-capa-3x4" component={CoverJR} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="JURO" component={Juro} durationInFrames={JR_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="FOME-capa-9x16" component={CoverFOME} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="FOME-capa-3x4" component={CoverFOME} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="L7" component={L7} durationInFrames={L7_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="L7-capa" component={CoverL7} defaultProps={{l: 630, r: 3480}} durationInFrames={L7_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="L7P" component={L7Preview} defaultProps={{step: 60, off: 30}} durationInFrames={L7_DURATION} fps={30} width={1920} height={1080} />
    <Composition id="FOME" component={Fome} durationInFrames={FOME_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="ENG-capa-9x16" component={CoverENG} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="ENG-capa-3x4" component={CoverENG} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="ALI-capa-9x16" component={CoverALI} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="ALI-capa-3x4" component={CoverALI} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="COM-capa-9x16" component={CoverCOM} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="COM-capa-3x4" component={CoverCOM} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="NAV-capa-9x16" component={CoverNAV} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="NAV-capa-3x4" component={CoverNAV} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="MEUTEMPO" component={MeuTempo} durationInFrames={MT_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="MT-capa-9x16" component={CoverMT} defaultProps={{h: 1920}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="MT-capa-3x4" component={CoverMT} defaultProps={{h: 1440}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="REPARA" component={Repara} durationInFrames={REP_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EA888" component={EA888Video} defaultProps={{de: 0, som: true}} durationInFrames={EA888_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EA888-teste" component={EA888Video} defaultProps={{de: 4.6, som: true}} durationInFrames={180} fps={30} width={1080} height={1920} />
    <Composition id="EA888-teste-som" component={EA888Video} defaultProps={{de: 29.6, som: true}} durationInFrames={165} fps={30} width={1080} height={1920} />
    <Composition id="EA888-teste-final" component={EA888Video} defaultProps={{de: 42.4, som: true}} durationInFrames={405} fps={30} width={1080} height={1920} />
    <Composition id="EA888-teste-carros" component={EA888Video} defaultProps={{de: 33.2, som: true}} durationInFrames={290} fps={30} width={1080} height={1920} />
    <Composition id="EA888-capa-9x16" component={CoverEA888} defaultProps={{h: 1920}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="EA888-capa-3x4" component={CoverEA888} defaultProps={{h: 1440}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="EA888-capa-misterio-9x16" component={CoverEA888} defaultProps={{h: 1920, misterio: true}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="EA888-capa-misterio-3x4" component={CoverEA888} defaultProps={{h: 1440, misterio: true}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="EA888-previa" component={PreviaEA888} durationInFrames={1} fps={30} width={2400} height={1200} />
    <Composition id="AP-previa" component={PreviaAP} durationInFrames={1} fps={30} width={2400} height={1600} />
    <Composition id="AP" component={APVideo} defaultProps={{som: true}} durationInFrames={AP_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="AP-capa-9x16" component={CoverAP} defaultProps={{h: 1920}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="AP-capa-3x4" component={CoverAP} defaultProps={{h: 1440}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="AP-capa-misterio-9x16" component={CoverAP} defaultProps={{h: 1920, misterio: true}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="AP-capa-misterio-3x4" component={CoverAP} defaultProps={{h: 1440, misterio: true}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="GOL-motion" component={TesteMotion} durationInFrames={Math.round(MOTION_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="GOL-abertura" component={Abertura} durationInFrames={Math.round(ABERTURA_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="GOL-materias" component={TesteMaterias} durationInFrames={330} fps={30} width={1920} height={1080} />
    <Composition id="GOL-previa-ar" component={PreviaAr} durationInFrames={1} fps={30} width={2400} height={1280} />
    <Composition id="GOL-bloco4" component={Bloco4} durationInFrames={Math.round(BLOCO4_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="GOL-bloco5" component={Bloco5} durationInFrames={Math.round(BLOCO5_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="GOL-bloco6" component={Bloco6} durationInFrames={Math.round(BLOCO6_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="GOL-bloco7" component={Bloco7} durationInFrames={Math.round(BLOCO7_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="GOL-bloco8" component={Bloco8} durationInFrames={Math.round(BLOCO8_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="GOL-bloco9" component={Bloco9} durationInFrames={Math.round(BLOCO9_DUR * 30)} fps={30} width={1920} height={1080} />
    <Composition id="GOL-bloco10" component={Bloco10} durationInFrames={Math.round(BLOCO10_DUR * 30)} fps={30} width={1920} height={1080} />
    {TOPICOS.map((_, i) => <Composition key={i} id={`GOL-topico${i + 1}`} component={Topico} defaultProps={{i}} durationInFrames={Math.round((TOPICO_DUR + RESPIRO[i]) * 30)} fps={30} width={1920} height={1080} />)}
    <Composition id="GOL-short-ap" component={ShortAP} durationInFrames={SHORT_AP_DUR} fps={30} width={1080} height={1920} />
    {[0, 1, 2, 3, 4].map((i) => <Composition key={i} id={`GOL-tiktok-${i + 1}`} component={ParteTikTok} defaultProps={{i}} durationInFrames={parteDur(i)} fps={30} width={1080} height={1920} />)}
    <Composition id="GOL-capa-16x9" component={CapaGol} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="GOL-capa2-16x9" component={CapaGol2} defaultProps={{l1: 'MOTOR DE', l2: 'FUSCA?', selo: 'Nasceu errado...', cor2: true}} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="GOL-capa2-3x4" component={CapaGol2} defaultProps={{l1: 'MOTOR DE', l2: 'FUSCA?', selo: 'Nasceu errado...', cor2: true}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="GOL-capa-foto-a" component={CapaGolFoto} defaultProps={{carro: 'vermelho' as const, l1: 'ELE NASCEU', l2: 'ERRADO', selo: 'E mesmo assim...'}} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="GOL-capa-foto-b" component={CapaGolFoto} defaultProps={{carro: 'primeiro' as const, l1: 'ELE NASCEU', l2: 'ERRADO', motor: 'Motor de Fusca'}} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="GOL-capa-cine" component={CapaGolCine} defaultProps={{l1: 'NASCEU', l2: 'ERRADO'}} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="GOL-capa-rua" component={CapaGolRua} defaultProps={{}} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="GOL-capa-3x4" component={CapaGol} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="GOL-fotos" component={TesteFotos} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="GOL-foto-raiox" component={FotoCarro} defaultProps={{i: 2, raiox: true, w: 1920, h: 1080}} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="GOL-foto-gol" component={FotoCarro} defaultProps={{i: 2, w: 1440, h: 960}} durationInFrames={1} fps={30} width={1440} height={960} />
    <Composition id="GOL-foto-voyage" component={FotoCarro} defaultProps={{i: 1, w: 1440, h: 960}} durationInFrames={1} fps={30} width={1440} height={960} />
    <Composition id="GOL-mapa" component={TesteMapa} durationInFrames={165} fps={30} width={1920} height={1080} />
    <Composition id="GOL-reportagem" component={DemoReportagem} durationInFrames={390} fps={30} width={1920} height={1080} />
    <Composition id="AP-teste" component={APVideo} defaultProps={{de: 8.9, som: true}} durationInFrames={162} fps={30} width={1080} height={1920} />
    <Composition id="AP-raiox" component={PreviaRaioXAP} durationInFrames={1} fps={30} width={2400} height={1560} />
    <Composition id="AP-carros" component={PreviaCarrosAP} durationInFrames={1} fps={30} width={2560} height={1320} />
    <Composition id="EA888-carros" component={PreviaCarros} durationInFrames={1} fps={30} width={2400} height={2400} />
    <Composition id="P911-previa" component={Previa911} durationInFrames={1} fps={30} width={2000} height={1120} />
    <Composition id="P911" component={P911} defaultProps={{som: true}} durationInFrames={P911_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="P911-capa-9x16" component={Cover911} defaultProps={{h: 1920}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="P911-capa-3x4" component={Cover911} defaultProps={{h: 1440}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="P911-capa-misterio-9x16" component={Cover911} defaultProps={{h: 1920, misterio: true}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="P911-capa-misterio-3x4" component={Cover911} defaultProps={{h: 1440, misterio: true}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="P911-teste" component={P911Teste} defaultProps={{som: true}} durationInFrames={P911_TESTE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Logo-perfil" component={LogoPerfil} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="Logo-perfil-branco" component={LogoPerfilBranco} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="Logo-horizontal" component={LogoHorizontal} defaultProps={{n: 'redline' as const}} durationInFrames={1} fps={30} width={2000} height={700} />
    <Composition id="Logo-banner" component={BannerYT} defaultProps={{n: 'redline' as const}} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Logo8-horizontal" component={LogoHorizontal} defaultProps={{n: '8mil' as const}} durationInFrames={1} fps={30} width={2000} height={700} />
    <Composition id="Logo8-banner" component={BannerYT} defaultProps={{n: '8mil' as const}} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Logo8-marca-dagua" component={MarcaDagua} defaultProps={{n: '8mil' as const}} durationInFrames={1} fps={30} width={600} height={160} />
    <Composition id="Logo-marca-dagua-quadrada" component={MarcaDaguaQuadrada} durationInFrames={1} fps={30} width={600} height={600} />
    <Composition id="Logo-marca-dagua" component={MarcaDagua} defaultProps={{n: 'redline' as const}} durationInFrames={1} fps={30} width={600} height={160} />
    <Composition id="RX7-capa-estudio-9x16" component={CoverRX7Estudio} defaultProps={{h: 1920}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="RX7-capa-estudio-3x4" component={CoverRX7Estudio} defaultProps={{h: 1440}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="REP-capa-9x16" component={CoverREP} defaultProps={{h: 1920}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="REP-capa-3x4" component={CoverREP} defaultProps={{h: 1440}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="CURSO-banner-r6" component={BannerR6} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="CURSO-banner-rafa" component={BannerRafa} durationInFrames={1} fps={30} width={1920} height={1080} />
    {ELENCO_R6.map((_, i) => <Composition key={'r6' + i} id={`CURSO-r6-${i}`} component={CardR6} defaultProps={{i}} durationInFrames={1} fps={30} width={1080} height={1350} />)}
    {ELENCO_RAFA.map((_, i) => <Composition key={'rf' + i} id={`CURSO-rafa-${i}`} component={CardRafa} defaultProps={{i}} durationInFrames={1} fps={30} width={1080} height={1350} />)}
    <Composition id="NAVOLTA" component={NaVolta} durationInFrames={NAV_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="COMIDA" component={Comida} durationInFrames={COM_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="VOUALI" component={VouAli} durationInFrames={ALI_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="ENGOLE" component={Engole} durationInFrames={ENG_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="CASACO" component={Casaco_} durationInFrames={CAS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="ACHAR" component={Achar} durationInFrames={ACH_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="AOS18" component={Aos18} durationInFrames={A18_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="A18-capa-9x16" component={CoverA18} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="A18-capa-3x4" component={CoverA18} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="ACH-capa-9x16" component={CoverACH} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="ACH-capa-3x4" component={CoverACH} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="CAS-capa-9x16" component={CoverCAS} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="CAS-capa-3x4" component={CoverCAS} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="MAESABE" component={MaeSabe} durationInFrames={MS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="LAJEWIFI" component={LajeWifi} durationInFrames={LW_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="TOCHEGANDO" component={ToChegando} durationInFrames={TC_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="CINCO-capa-9x16" component={CoverCinco} defaultProps={{h: 1920}} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="CINCO-capa-3x4" component={CoverCinco} defaultProps={{h: 1440}} durationInFrames={60} fps={30} width={1080} height={1440} />
    <Composition id="LookTest" component={LookTest} defaultProps={{shot: 0}} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="PoseTest" component={PoseTest} defaultProps={{i: 0}} durationInFrames={30} fps={30} width={1080} height={1080} />
    <Composition id="R6Test" component={R6Test} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="BlockTest" component={BlockTest} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="JetaoTest" component={JetaoTest} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="BikeTest" component={BikeTest} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="RX7" component={RX7} defaultProps={{som: true}} durationInFrames={RX7_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="RX7-capa-9x16" component={CoverRX7} defaultProps={{h: 1920}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="RX7-capa-3x4" component={CoverRX7} defaultProps={{h: 1440}} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="RX7-teste" component={Rx7Teste} defaultProps={{som: true}} durationInFrames={RX7_TESTE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="CastTest" component={CastTest} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
