import { useState } from "react";
import {
  Copy,
  Check,
  MessageCircle,
  Instagram,
  Video,
  Download,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { buildAffiliateLink, formatAffiliateShortPath } from "@/lib/affiliates";
import { useI18n, type SupportedLocale } from "@/lib/i18n";

interface AffiliatePromoKitProps {
  code: string;
  affiliateName: string;
}

type KitTab = "whatsapp" | "stories" | "reels" | "card";

const PROMO_KIT_COPY: Record<
  SupportedLocale,
  {
    canvasHeader: string;
    canvasH1: string;
    canvasH2: string;
    canvasH3: string;
    canvasSub1: string;
    canvasSub2: string;
    canvasCta: string;
    canvasStickerNote: string;
    waTitle1: string;
    waText1: string;
    waTitle2: string;
    waText2: string;
    st1Step: string;
    st1Text: string;
    st2Step: string;
    st2Text: string;
    st3Step: string;
    st3Text: string;
    reelsScript: string;
    toastCopied: string;
    toastPngGenErr: string;
    toastPngSaved: string;
    toastPngErr: string;
    tabWhatsapp: string;
    tabStories: string;
    tabReels: string;
    tabCard: string;
    kitEyebrow: string;
    kitTitle: string;
    kitSubPrefix: string;
    copiedBtn: string;
    copyTextBtn: string;
    copyStoryBtn: string;
    reelsCopiedBtn: string;
    copyReelsBtn: string;
    cardEyebrow: string;
    cardDescPrefix: string;
    cardDescStrong: string;
    cardDescMid: string;
    generatingPng: string;
    downloadArt: string;
    linkCopied: string;
    copyLink: string;
  }
> = {
  pt: {
    canvasHeader: "PROTOCOLO SOLAR  •  REVOLUÇÃO SOLAR",
    canvasH1: "A cidade onde você",
    canvasH2: "passa o aniversário",
    canvasH3: "muda o seu ano.",
    canvasSub1: "Descubra qual destino ativa Dinheiro,",
    canvasSub2: "Amor, Carreira ou Virada de Vida.",
    canvasCta: "TOQUE NO LINK AQUI PARA TESTAR",
    canvasStickerNote: "(cole seu sticker de link do Instagram aqui)",
    waTitle1: "Para Amigos e Grupos",
    waText1:
      "Gente, fiz um mapa surreal no Protocolo Solar que calcula exatamente qual cidade do mundo ativa mais dinheiro, amor ou carreira no dia do seu aniversário (Revolução Solar).\n\nTesta o seu aqui pra ver onde cai o seu próximo ano:\n{link}",
    waTitle2: "Para Quem Vai Fazer Aniversário",
    waText2:
      "Oi! Lembrei de você porque seu aniversário tá chegando ✨ Você já viu o Protocolo Solar? Ele calcula pela sua hora de nascimento qual cidade potencializa os seus próximos 12 meses.\n\nDá pra ver a prévia do seu aqui:\n{link}",
    st1Step: "Story 1 — Gancho",
    st1Text:
      "Você sabia que a cidade onde você está no exato minuto do seu aniversário muda a energia dos seus próximos 12 meses? ☀️\n\nNa Astrologia isso se chama Revolução Solar — e mudar de cidade muda o seu Ascendente do ano.",
    st2Step: "Story 2 — Prova",
    st2Text:
      "Eu testei minha data e hora de nascimento no Protocolo Solar e ele calculou as 12 Casas no mapa mundial — mostrando qual destino ativa Dinheiro, Amor, Carreira ou Mudança de Vida.",
    st3Step: "Story 3 — Sticker de Link",
    st3Text:
      "Coloquei o link aqui pra você testar sua data de nascimento e ver qual cidade ativa o seu próximo ciclo 👇\n\nLink para o sticker:\n{link}",
    reelsScript:
      "ROTEIRO CURTO (25s — Reels / TikTok / Shorts)\n\n[0–3s • GANCHO NA TELA]\n\"A cidade onde você passa o seu aniversário pode destravar o seu ano inteiro — e quase ninguém sabe disso.\"\n\n[3–15s • MOSTRANDO A TELA DO PROTOCOLO SOLAR]\n\"Na Revolução Solar, o mapa do seu novo ano é calculado para a cidade onde você está no dia do seu aniversário. Eu coloquei minha data, hora e cidade de nascimento no Protocolo Solar e ele mostrou qual destino ativa dinheiro, amor, carreira ou virada de vida.\"\n\n[15–25s • CHAMADA PARA AÇÃO]\n\"Dá pra testar inclusive aniversários passados pra confirmar se bateu com a sua vida. O link tá na minha bio — testa o seu!\"\n\nLink para bio ou comentário fixado:\n{link}",
    toastCopied: "Copiado com seu link exclusivo!",
    toastPngGenErr: "Não foi possível gerar a imagem.",
    toastPngSaved: "Arte 9:16 baixada! Poste nos Stories com seu sticker de link.",
    toastPngErr: "Erro ao gerar a arte 9:16.",
    tabWhatsapp: "WhatsApp",
    tabStories: "3 Stories",
    tabReels: "Roteiro Reels",
    tabCard: "Arte 9:16",
    kitEyebrow: "Kit Pronto de Divulgação",
    kitTitle: "Materiais prontos com seu link",
    kitSubPrefix: "Todos os roteiros já vêm preenchidos com",
    copiedBtn: "Copiado!",
    copyTextBtn: "Copiar Texto",
    copyStoryBtn: "Copiar Story",
    reelsCopiedBtn: "Roteiro Copiado!",
    copyReelsBtn: "Copiar Roteiro Completo",
    cardEyebrow: "Arte 9:16 (1080×1920) para Stories e Status",
    cardDescPrefix: "Baixe o cartão editorial com espaço reservado para o",
    cardDescStrong: "Sticker de Link",
    cardDescMid: "do Instagram usando",
    generatingPng: "Gerando PNG...",
    downloadArt: "Baixar Arte 9:16",
    linkCopied: "Link Copiado!",
    copyLink: "Copiar Link",
  },
  es: {
    canvasHeader: "PROTOCOLO SOLAR  •  REVOLUCIÓN SOLAR",
    canvasH1: "La ciudad donde",
    canvasH2: "pasas tu cumpleaños",
    canvasH3: "cambia todo tu año.",
    canvasSub1: "Descubre qué destino activa Dinero,",
    canvasSub2: "Amor, Carrera o Giro de Vida.",
    canvasCta: "TOCA EL ENLACE AQUÍ PARA PROBAR",
    canvasStickerNote: "(pega aquí tu sticker de enlace de Instagram)",
    waTitle1: "Para Amigos y Grupos",
    waText1:
      "Chicos, hice un mapa increíble en Protocolo Solar que calcula qué ciudad del mundo activa más dinero, amor o carrera el día de tu cumpleaños (Revolución Solar).\n\nPruébalo aquí para ver dónde cae tu próximo año:\n{link}",
    waTitle2: "Para Quien Va a Cumplir Años",
    waText2:
      "¡Hola! Me acordé de ti porque se acerca tu cumpleaños ✨ ¿Ya conoces Protocolo Solar? Calcula con tu hora de nacimiento qué ciudad potencia tus próximos 12 meses.\n\nPuedes ver tu vista previa aquí:\n{link}",
    st1Step: "Story 1 — Gancho",
    st1Text:
      "¿Sabías que la ciudad donde estás en el minuto exacto de tu cumpleaños cambia la energía de tus próximos 12 meses? ☀️\n\nEn Astrología esto se llama Revolución Solar — y cambiar de ciudad cambia tu Ascendente del año.",
    st2Step: "Story 2 — Prueba",
    st2Text:
      "Probé mi fecha y hora de nacimiento en Protocolo Solar y calculó las 12 Casas en el mapa mundial — mostrando qué destino activa Dinero, Amor, Carrera o Cambio de Vida.",
    st3Step: "Story 3 — Sticker de Enlace",
    st3Text:
      "Dejé el enlace aquí para que pruebes tu fecha de nacimiento y veas qué ciudad activa tu próximo ciclo 👇\n\nEnlace para el sticker:\n{link}",
    reelsScript:
      "GUION CORTO (25s — Reels / TikTok / Shorts)\n\n[0–3s • GANCHO EN PANTALLA]\n\"La ciudad donde pasas tu cumpleaños puede desbloquear todo tu año — y casi nadie lo sabe.\"\n\n[3–15s • MOSTRANDO LA PANTALLA DE PROTOCOLO SOLAR]\n\"En la Revolución Solar, la carta de tu nuevo año se calcula para la ciudad donde estás el día de tu cumpleaños. Puse mi fecha, hora y ciudad de nacimiento y mostró qué destino activa dinero, amor, carrera o giro de vida.\"\n\n[15–25s • LLAMADO A LA ACCIÓN]\n\"Incluso puedes probar cumpleaños pasados para comprobarlo. El enlace está en mi bio — ¡pruébalo!\"\n\nEnlace para bio o comentario fijado:\n{link}",
    toastCopied: "¡Copiado con tu enlace exclusivo!",
    toastPngGenErr: "No se pudo generar la imagen.",
    toastPngSaved: "¡Arte 9:16 descargado! Súbelo a Stories con tu sticker de enlace.",
    toastPngErr: "Error al generar el arte 9:16.",
    tabWhatsapp: "WhatsApp",
    tabStories: "3 Stories",
    tabReels: "Guion Reels",
    tabCard: "Arte 9:16",
    kitEyebrow: "Kit Listo de Difusión",
    kitTitle: "Materiales listos con tu enlace",
    kitSubPrefix: "Todos los guiones ya incluyen",
    copiedBtn: "¡Copiado!",
    copyTextBtn: "Copiar Texto",
    copyStoryBtn: "Copiar Story",
    reelsCopiedBtn: "¡Guion Copiado!",
    copyReelsBtn: "Copiar Guion Completo",
    cardEyebrow: "Arte 9:16 (1080×1920) para Stories y Estados",
    cardDescPrefix: "Descarga la tarjeta editorial con espacio reservado para el",
    cardDescStrong: "Sticker de Enlace",
    cardDescMid: "de Instagram usando",
    generatingPng: "Generando PNG...",
    downloadArt: "Descargar Arte 9:16",
    linkCopied: "¡Enlace Copiado!",
    copyLink: "Copiar Enlace",
  },
  en: {
    canvasHeader: "PROTOCOLO SOLAR  •  SOLAR RETURN",
    canvasH1: "The city where you",
    canvasH2: "spend your birthday",
    canvasH3: "changes your year.",
    canvasSub1: "Find out which destination activates Money,",
    canvasSub2: "Love, Career, or a Life Shift.",
    canvasCta: "TAP THE LINK HERE TO TRY IT",
    canvasStickerNote: "(place your Instagram link sticker here)",
    waTitle1: "For Friends & Groups",
    waText1:
      "I just ran an incredible map on Protocolo Solar that calculates which city in the world activates more money, love, or career on your birthday (Solar Return).\n\nTry yours here to see where your next year lands:\n{link}",
    waTitle2: "For Someone's Upcoming Birthday",
    waText2:
      "Hey! I thought of you because your birthday is coming up ✨ Have you seen Protocolo Solar? Using your birth time, it calculates which city amplifies your next 12 months.\n\nYou can preview yours here:\n{link}",
    st1Step: "Story 1 — Hook",
    st1Text:
      "Did you know that the city you're in at the exact minute of your birthday shifts the energy of your next 12 months? ☀️\n\nIn astrology this is called a Solar Return — and changing cities shifts your annual Ascendant.",
    st2Step: "Story 2 — Proof",
    st2Text:
      "I entered my birth date and time on Protocolo Solar and it mapped all 12 Houses across the globe — revealing which destination activates Money, Love, Career, or a Life Reset.",
    st3Step: "Story 3 — Link Sticker",
    st3Text:
      "I put the link here so you can enter your birth date and see which city activates your next cycle 👇\n\nLink for your sticker:\n{link}",
    reelsScript:
      "SHORT SCRIPT (25s — Reels / TikTok / Shorts)\n\n[0–3s • ON-SCREEN HOOK]\n\"The city where you spend your birthday can unlock your entire year — and almost nobody knows this.\"\n\n[3–15s • SHOWING THE PROTOCOLO SOLAR SCREEN]\n\"In a Solar Return chart, your new year is calculated for the exact city where you are on your birthday. I entered my birth date, time, and city on Protocolo Solar and it showed which destination activates money, love, career, or a life shift.\"\n\n[15–25s • CALL TO ACTION]\n\"You can even test past birthdays to verify it against your life. The link is in my bio — try yours!\"\n\nLink for bio or pinned comment:\n{link}",
    toastCopied: "Copied with your referral link!",
    toastPngGenErr: "Could not generate the image.",
    toastPngSaved: "9:16 artwork downloaded! Post on Stories with your link sticker.",
    toastPngErr: "Error generating 9:16 artwork.",
    tabWhatsapp: "WhatsApp",
    tabStories: "3 Stories",
    tabReels: "Reels Script",
    tabCard: "9:16 Artwork",
    kitEyebrow: "Ready-to-Share Promo Kit",
    kitTitle: "Ready-made materials with your link",
    kitSubPrefix: "All scripts are pre-filled with",
    copiedBtn: "Copied!",
    copyTextBtn: "Copy Text",
    copyStoryBtn: "Copy Story",
    reelsCopiedBtn: "Script Copied!",
    copyReelsBtn: "Copy Full Script",
    cardEyebrow: "9:16 Artwork (1080×1920) for Stories & Status",
    cardDescPrefix: "Download the editorial card with a reserved area for Instagram's",
    cardDescStrong: "Link Sticker",
    cardDescMid: "using",
    generatingPng: "Generating PNG...",
    downloadArt: "Download 9:16 Art",
    linkCopied: "Link Copied!",
    copyLink: "Copy Link",
  },
  fr: {
    canvasHeader: "PROTOCOLO SOLAR  •  RÉVOLUTION SOLAIRE",
    canvasH1: "La ville où vous",
    canvasH2: "fêtez votre anniversaire",
    canvasH3: "change votre année.",
    canvasSub1: "Découvrez quelle destination active Argent,",
    canvasSub2: "Amour, Carrière ou Tournant de Vie.",
    canvasCta: "TOUCHEZ LE LIEN ICI POUR TESTER",
    canvasStickerNote: "(collez ici votre sticker de lien Instagram)",
    waTitle1: "Pour Amis et Groupes",
    waText1:
      "J'ai fait une carte incroyable sur Protocolo Solar qui calcule quelle ville du monde active le plus d'argent, d'amour ou de carrière le jour de votre anniversaire (Révolution Solaire).\n\nTestez la vôtre ici pour voir votre prochaine année :\n{link}",
    waTitle2: "Pour un Prochain Anniversaire",
    waText2:
      "Coucou ! J'ai pensé à toi car ton anniversaire approche ✨ Tu connais Protocolo Solar ? À partir de ton heure de naissance, il calcule quelle ville amplifie tes 12 prochains mois.\n\nTu peux voir ton aperçu ici :\n{link}",
    st1Step: "Story 1 — Accroche",
    st1Text:
      "Saviez-vous que la ville où vous êtes à la minute exacte de votre anniversaire change l'énergie de vos 12 prochains mois ? ☀️\n\nEn astrologie, c'est la Révolution Solaire — et changer de ville déplace votre Ascendant de l'année.",
    st2Step: "Story 2 — Preuve",
    st2Text:
      "J'ai testé ma date et mon heure de naissance sur Protocolo Solar : il a calculé les 12 Maisons sur la carte mondiale pour révéler quelle destination active Argent, Amour, Carrière ou Nouveau Départ.",
    st3Step: "Story 3 — Sticker de Lien",
    st3Text:
      "Voici le lien pour tester votre date de naissance et voir quelle ville active votre prochain cycle 👇\n\nLien pour le sticker :\n{link}",
    reelsScript:
      "SCRIPT COURT (25s — Reels / TikTok / Shorts)\n\n[0–3s • ACCROCHE À L'ÉCRAN]\n\"La ville où vous passez votre anniversaire peut débloquer toute votre année — et presque personne ne le sait.\"\n\n[3–15s • ÉCRAN PROTOCOLO SOLAR]\n\"En Révolution Solaire, la carte de votre nouvelle année est calculée pour la ville où vous êtes le jour J. J'ai saisi ma date, mon heure et ma ville de naissance sur Protocolo Solar : il a montré quelle destination active argent, amour, carrière ou tournant de vie.\"\n\n[15–25s • APPEL À L'ACTION]\n\"On peut même tester d'anciens anniversaires pour vérifier. Le lien est dans ma bio — testez le vôtre !\"\n\nLien pour bio ou commentaire épinglé :\n{link}",
    toastCopied: "Copié avec votre lien exclusif !",
    toastPngGenErr: "Impossible de générer l'image.",
    toastPngSaved: "Visuel 9:16 téléchargé ! Publiez en Story avec votre sticker de lien.",
    toastPngErr: "Erreur lors de la génération du visuel 9:16.",
    tabWhatsapp: "WhatsApp",
    tabStories: "3 Stories",
    tabReels: "Script Reels",
    tabCard: "Visuel 9:16",
    kitEyebrow: "Kit de Partage Prêt à l'Emploi",
    kitTitle: "Contenus prêts avec votre lien",
    kitSubPrefix: "Tous les scripts incluent déjà",
    copiedBtn: "Copié !",
    copyTextBtn: "Copier le texte",
    copyStoryBtn: "Copier la Story",
    reelsCopiedBtn: "Script copié !",
    copyReelsBtn: "Copier le script complet",
    cardEyebrow: "Visuel 9:16 (1080×1920) pour Stories et Statuts",
    cardDescPrefix: "Téléchargez la carte éditoriale avec espace réservé pour le",
    cardDescStrong: "Sticker de Lien",
    cardDescMid: "Instagram utilisant",
    generatingPng: "Génération du PNG...",
    downloadArt: "Télécharger 9:16",
    linkCopied: "Lien copié !",
    copyLink: "Copier le lien",
  },
  it: {
    canvasHeader: "PROTOCOLO SOLAR  •  RIVOLUZIONE SOLARE",
    canvasH1: "La città in cui",
    canvasH2: "passi il compleanno",
    canvasH3: "cambia il tuo anno.",
    canvasSub1: "Scopri quale meta attiva Denaro,",
    canvasSub2: "Amore, Carriera o Svolta di Vita.",
    canvasCta: "TOCCA IL LINK QUI PER PROVARE",
    canvasStickerNote: "(incolla qui lo sticker del link di Instagram)",
    waTitle1: "Per Amici e Gruppi",
    waText1:
      "Ragazzi, ho creato una mappa assurda su Protocolo Solar che calcola esattamente quale città del mondo attiva più denaro, amore o carriera nel giorno del tuo compleanno (Rivoluzione Solare).\n\nProva il tuo qui per vedere il tuo prossimo anno:\n{link}",
    waTitle2: "Per Chi Sta per Compire gli Anni",
    waText2:
      "Ciao! Ho pensato a te perché si avvicina il tuo compleanno ✨ Conosci Protocolo Solar? Calcola dall'ora di nascita quale città potenzia i tuoi prossimi 12 mesi.\n\nPuoi vedere la tua anteprima qui:\n{link}",
    st1Step: "Story 1 — Gancio",
    st1Text:
      "Sapevi che la città in cui ti trovi nel minuto esatto del tuo compleanno cambia l'energia dei tuoi prossimi 12 mesi? ☀️\n\nIn astrologia si chiama Rivoluzione Solare — e cambiare città sposta il tuo Ascendente dell'anno.",
    st2Step: "Story 2 — Prova",
    st2Text:
      "Ho inserito data e ora di nascita su Protocolo Solar e ha calcolato le 12 Case sulla mappa mondiale — mostrando quale meta attiva Denaro, Amore, Carriera o Svolta di Vita.",
    st3Step: "Story 3 — Sticker del Link",
    st3Text:
      "Ho messo qui il link per farti provare la tua data di nascita e vedere quale città attiva il tuo prossimo ciclo 👇\n\nLink per lo sticker:\n{link}",
    reelsScript:
      "COPIONE BREVE (25s — Reels / TikTok / Shorts)\n\n[0–3s • GANCIO A SCHERMO]\n\"La città in cui passi il compleanno può sbloccare tutto il tuo anno — e quasi nessuno lo sa.\"\n\n[3–15s • SCHERMATA PROTOCOLO SOLAR]\n\"Nella Rivoluzione Solare, il tema del nuovo anno si calcola per la città in cui sei il giorno del compleanno. Ho inserito data, ora e città di nascita su Protocolo Solar e ha mostrato quale meta attiva denaro, amore, carriera o svolta.\"\n\n[15–25s • CALL TO ACTION]\n\"Puoi testare anche compleanni passati per verificarlo sulla tua vita. Il link è in bio — prova il tuo!\"\n\nLink per bio o commento fissato:\n{link}",
    toastCopied: "Copiato con il tuo link esclusivo!",
    toastPngGenErr: "Impossibile generare l'immagine.",
    toastPngSaved: "Grafica 9:16 scaricata! Pubblicala nelle Stories con lo sticker del link.",
    toastPngErr: "Errore nella generazione della grafica 9:16.",
    tabWhatsapp: "WhatsApp",
    tabStories: "3 Stories",
    tabReels: "Copione Reels",
    tabCard: "Grafica 9:16",
    kitEyebrow: "Kit di Promozione Pronto",
    kitTitle: "Materiali pronti con il tuo link",
    kitSubPrefix: "Tutti i testi includono già",
    copiedBtn: "Copiato!",
    copyTextBtn: "Copia Testo",
    copyStoryBtn: "Copia Story",
    reelsCopiedBtn: "Copione Copiato!",
    copyReelsBtn: "Copia Copione Completo",
    cardEyebrow: "Grafica 9:16 (1080×1920) per Stories e Stato",
    cardDescPrefix: "Scarica la scheda editoriale con spazio riservato per lo",
    cardDescStrong: "Sticker del Link",
    cardDescMid: "di Instagram usando",
    generatingPng: "Generazione PNG...",
    downloadArt: "Scarica Grafica 9:16",
    linkCopied: "Link Copiato!",
    copyLink: "Copia Link",
  },
};

const drawStoryPromoPng = async (code: string, k: (typeof PROMO_KIT_COPY)["pt"]): Promise<Blob | null> => {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }

  // Fundo void obsidian oficial Protocolo Solar
  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, "#02050A");
  bg.addColorStop(0.45, "#07101A");
  bg.addColorStop(1, "#03060C");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  const glow = ctx.createRadialGradient(540, 620, 40, 540, 620, 560);
  glow.addColorStop(0, "rgba(201, 162, 39, 0.32)");
  glow.addColorStop(0.5, "rgba(201, 162, 39, 0.10)");
  glow.addColorStop(1, "rgba(2, 5, 10, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);

  // Órbitas vetoriais finas em champagne gold
  ctx.strokeStyle = "rgba(232, 213, 155, 0.18)";
  ctx.lineWidth = 2;
  [210, 320, 440].forEach((r) => {
    ctx.beginPath();
    ctx.arc(540, 620, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Sol central em ouro champanhe
  const sun = ctx.createRadialGradient(540, 620, 12, 540, 620, 110);
  sun.addColorStop(0, "#FFF8E1");
  sun.addColorStop(0.48, "#C9A227");
  sun.addColorStop(1, "rgba(201, 162, 39, 0)");
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(540, 620, 110, 0, Math.PI * 2);
  ctx.fill();

  // Moldura fina editorial
  ctx.strokeStyle = "rgba(232, 213, 155, 0.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 984, 1824);

  ctx.textAlign = "center";

  // Badge topo
  ctx.fillStyle = "#E8D59B";
  ctx.font = "600 24px 'Inter', sans-serif";
  ctx.fillText(k.canvasHeader, 540, 165);

  // Headline principal em Marcellus (peso 400 — fiel à marca!)
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "400 72px 'PS Marcellus', 'Cinzel', serif";
  ctx.fillText(k.canvasH1, 540, 960);
  ctx.fillText(k.canvasH2, 540, 1048);

  ctx.fillStyle = "#E8D59B";
  ctx.fillText(k.canvasH3, 540, 1136);

  // Subtítulo
  ctx.fillStyle = "rgba(242, 244, 247, 0.78)";
  ctx.font = "400 32px 'Inter', sans-serif";
  ctx.fillText(k.canvasSub1, 540, 1235);
  ctx.fillText(k.canvasSub2, 540, 1285);

  // Espaço dedicado para o Sticker de Link do Instagram Stories
  ctx.fillStyle = "rgba(201, 162, 39, 0.12)";
  ctx.strokeStyle = "rgba(201, 162, 39, 0.55)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(170, 1400, 740, 190, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#F5DE98";
  ctx.font = "600 26px 'Inter', sans-serif";
  ctx.fillText(k.canvasCta, 540, 1468);
  ctx.fillStyle = "rgba(242, 244, 247, 0.6)";
  ctx.font = "400 23px 'Inter', sans-serif";
  ctx.fillText(k.canvasStickerNote, 540, 1525);

  // Rodapé com link curto limpo
  ctx.fillStyle = "rgba(232, 213, 155, 0.78)";
  ctx.font = "500 24px 'JetBrains Mono', monospace";
  ctx.fillText(formatAffiliateShortPath(code), 540, 1775);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
};

export const AffiliatePromoKit = ({ code }: AffiliatePromoKitProps) => {
  const { locale } = useI18n();
  const k = PROMO_KIT_COPY[locale] || PROMO_KIT_COPY.pt;
  const [tab, setTab] = useState<KitTab>("whatsapp");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingCard, setDownloadingCard] = useState(false);

  const link = buildAffiliateLink(code);

  const whatsappMessages = [
    {
      id: "wa-amigos",
      title: k.waTitle1,
      text: k.waText1.replace("{link}", link),
    },
    {
      id: "wa-aniversariante",
      title: k.waTitle2,
      text: k.waText2.replace("{link}", link),
    },
  ];

  const storiesSequence = [
    {
      id: "st-1",
      step: k.st1Step,
      text: k.st1Text,
    },
    {
      id: "st-2",
      step: k.st2Step,
      text: k.st2Text,
    },
    {
      id: "st-3",
      step: k.st3Step,
      text: k.st3Text.replace("{link}", link),
    },
  ];

  const reelsScript = k.reelsScript.replace("{link}", link);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success(k.toastCopied);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const handleDownloadStoryCard = async () => {
    setDownloadingCard(true);
    try {
      const blob = await drawStoryPromoPng(code, k);
      if (!blob) throw new Error(k.toastPngGenErr);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `protocolo-solar-story-${code.toLowerCase()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(k.toastPngSaved);
    } catch {
      toast.error(k.toastPngErr);
    } finally {
      setDownloadingCard(false);
    }
  };

  const tabs: { id: KitTab; label: string; Icon: typeof MessageCircle }[] = [
    { id: "whatsapp", label: k.tabWhatsapp, Icon: MessageCircle },
    { id: "stories", label: k.tabStories, Icon: Instagram },
    { id: "reels", label: k.tabReels, Icon: Video },
    { id: "card", label: k.tabCard, Icon: Download },
  ];

  return (
    <section className="p-5 sm:p-7 rounded-[24px] bg-[#07101A]/90 border border-[#C9A227]/22 backdrop-blur-xl mb-7 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <span className="inline-flex items-center gap-1.5 font-ps-ui text-[11px] uppercase tracking-[0.18em] text-[#C9A227] font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" /> {k.kitEyebrow}
          </span>
          <h2 className="font-ps-display font-normal text-2xl text-white">
            {k.kitTitle}
          </h2>
          <p className="font-ps-ui text-xs text-[#94A3B8] mt-1">
            {k.kitSubPrefix}{" "}
            <span className="font-mono text-[#E8D59B]">{formatAffiliateShortPath(code)}</span>.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 p-1 rounded-xl bg-[#040912]/80 border border-white/10">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-ps-ui font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                tab === id
                  ? "bg-[#C9A227] text-[#02050A]"
                  : "text-[#AAB6C4] hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === "whatsapp" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {whatsappMessages.map((msg) => (
            <div
              key={msg.id}
              className="p-5 rounded-2xl bg-[#040912]/75 border border-white/[0.08] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="font-ps-ui text-xs uppercase tracking-[0.14em] text-[#E8D59B] font-semibold">
                  {msg.title}
                </p>
                <p className="font-ps-ui text-sm text-[#CBD5E1] whitespace-pre-line leading-relaxed">
                  {msg.text}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(msg.id, msg.text)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9A227]/15 hover:bg-[#C9A227]/25 border border-[#C9A227]/40 text-[#F5DE98] font-ps-ui text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === msg.id ? k.copiedBtn : k.copyTextBtn}</span>
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(msg.text)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#F2F4F7] font-ps-ui text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "stories" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {storiesSequence.map((st) => (
            <div
              key={st.id}
              className="p-5 rounded-2xl bg-[#040912]/75 border border-white/[0.08] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="font-ps-ui text-xs uppercase tracking-[0.14em] text-[#E8D59B] font-semibold">
                  {st.step}
                </p>
                <p className="font-ps-ui text-sm text-[#CBD5E1] whitespace-pre-line leading-relaxed">
                  {st.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(st.id, st.text)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#F2F4F7] font-ps-ui text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedId === st.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === st.id ? k.copiedBtn : k.copyStoryBtn}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "reels" && (
        <div className="p-5 rounded-2xl bg-[#040912]/75 border border-white/[0.08] space-y-4">
          <pre className="font-ps-ui text-sm text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
            {reelsScript}
          </pre>
          <button
            type="button"
            onClick={() => handleCopy("reels-script", reelsScript)}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#C9A227]/15 hover:bg-[#C9A227]/25 border border-[#C9A227]/40 text-[#F5DE98] font-ps-ui text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            {copiedId === "reels-script" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedId === "reels-script" ? k.reelsCopiedBtn : k.copyReelsBtn}</span>
          </button>
        </div>
      )}

      {tab === "card" && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#040912]/75 border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-lg">
            <p className="font-ps-ui text-xs uppercase tracking-[0.14em] text-[#E8D59B] font-semibold">
              {k.cardEyebrow}
            </p>
            <p className="font-ps-ui text-sm text-[#CBD5E1] leading-relaxed">
              {k.cardDescPrefix} <strong className="text-white">{k.cardDescStrong}</strong> {k.cardDescMid}{" "}
              <span className="font-mono text-xs text-[#E8D59B]">{formatAffiliateShortPath(code)}</span>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto shrink-0">
            <button
              type="button"
              disabled={downloadingCard}
              onClick={handleDownloadStoryCard}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C9A227] hover:bg-[#D9B643] text-[#02050A] font-ps-ui text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingCard ? k.generatingPng : k.downloadArt}</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy("card-link", link)}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#F2F4F7] font-ps-ui text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              {copiedId === "card-link" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copiedId === "card-link" ? k.linkCopied : k.copyLink}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default AffiliatePromoKit;
