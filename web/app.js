/*
 * LeonidasMap - page logic.
 *
 * Written in ES5 on purpose (var, function, XMLHttpRequest, no arrow functions,
 * no template strings, no optional chaining) so it runs on the PS5 browser.
 *
 * Coordinates:
 *   world  [x, y]   game coordinates (markers.json, /api/*), +y = north
 *   pixel  [px, py] full-resolution image at tiles.maxZoom, origin top-left
 *   latlng          Leaflet CRS.Simple, obtained with map.unproject(pixel, maxZoom)
 * world <-> pixel is an affine transform fitted to config.calibration.points.
 *
 * Optional query string: ?api=<host>:9793 to talk to a PS5
 * while serving this page from elsewhere during development.
 */
(function () {
  'use strict';

  // ------------------------------------------------------------ settings
  var BASE = (function () {
    var m = /[?&]api=([^&]+)/.exec(window.location.search);
    return m ? decodeURIComponent(m[1]).replace(/\/+$/, '') : '';
  })();
  var CALIB_MODE = false;
  var STORE_KEY = 'leonidasmap.v1';
  var DEFAULT_CONFIG = {
    tiles: { minZoom: 0, maxZoom: 4, tileSize: 256, path: 'tiles/{z}/{x}/{y}.png' },
    calibration: { points: [] },
    ui: { playerPollMs: 1000, statusPollMs: 3000, panStepPx: 200 }
  };
  var lang = 'zh';
  var I18N = {
    zh: {
    "searchPlaceholder": "搜索秘密、卡片、地点…",
    "clearSearch": "清空搜索",
    "loadingMarkers": "正在加载标记…",
    "selectAll": "全选",
    "clearMap": "清空地图",
    "backCats": "← 分类",
    "viewOnMap": "在地图上查看",
    "viewOnMapTitle": "关闭菜单并在地图上查看地点",
    "soloThis": "仅此类",
    "soloAll": "显示全部",
    "soloTitle": "切换仅显示此类或全部类别",
    "prevBtn": "◀ 上一个",
    "nextBtn": "下一个 ▶",
    "prevShort": "上一个",
    "nextShort": "下一个",
    "collectedBadge": "✓ 已收集",
    "pinInGame": "在游戏中标记",
    "unmarkSeen": "取消已查看",
    "onMeBtn": "◎ 定位自己",
    "autoRemove7m": "7 米内自动移除",
    "hideSeen": "隐藏已查看",
    "zoomInTitle": "放大（R2 / +）",
    "zoomOutTitle": "缩小（L2 / -）",
    "centerMeTitle": "定位自己（L3 / 三角键 / M）",
    "pinCenterTitle": "在准星处标记（叉键 / 回车）",
    "hudMenu": "菜单",
    "hudLegend": "图例",
    "hudMove": "移动",
    "hudZoom": "缩放",
    "hudPin": "标记",
    "hudMe": "定位",
    "hudBack": "返回",
    "hudStep": "上一个 / 下一个",
    "hudClearNear": "游戏内移除最近标记（10 米内）",
    "shortcutTip": "在游戏中移除 10 米内最近的标记",
    "mvPin": "📌 标记",
    "mvSeen": "✓ 已查看",
    "mvMark": "✓ 标为已查看",
    "mvTapNext": "点按 ▶ 查看第一个地点",
    "noPointsCat": "此分类暂无地点。",
    "stepPrompt": "点击下一个或下方条目以放大查看",
    "collectedSuffix": "（已查看或收集）",
    "popupSeen": "✓ 已查看或收集",
    "popupPin": "在游戏中标记",
    "popupMarkSeen": "✓ 标为已查看或收集",
    "popupRemove": "移除游戏内标记",
    "popupAutoRemove": "进入 {n} 米范围时自动移除",
    "popupFixed": "已在游戏地图上标记",
    "summaryMap": "已显示 {vis} / {total} 个地点",
    "showOnMap": "在地图上显示",
    "hideFromMap": "从地图隐藏",
    "exploreCat": "筛选并浏览{name}",
    "filterBatchZero": "标记筛选结果（0 个待标记）",
    "filterBatchZeroHint": "请选择至少一个含未收集地点的分类。",
    "filterBatchAll": "标记筛选结果（{n}）",
    "filterBatchAllHint": "在游戏中标记筛选出的所有待处理地点。",
    "filterBatchNearest": "标记最近的 {n} 个（共 {total} 个）",
    "filterBatchNearestHint": "为避免游戏崩溃，同时最多标记 {max} 个地点。",
    "catBatchDone": "全部已查看或收集 ✓",
    "catBatchDoneHint": "此分类的所有地点均已收集。",
    "catBatchAll": "在游戏中全部标记（{n}）",
    "catBatchAllHint": "在游戏中标记尚未收集的所有地点。",
    "catBatchNext": "标记接下来 {n} 个（上限 {max}）",
    "catBatchNextHint": "同时最多标记 {max} 个地点，跳过已收集地点。",
    "batchProgress": "标记中 {i}/{total}…（点击停止）",
    "batchNone": "没有待标记的地点。",
    "batchLimit": "已达到 {max} 个标记的上限，请先点击“已标记”清除。",
    "batchStopped": "已标记 {n} 个后停止：{err}",
    "batchDone": "已在游戏中标记 {n} 个地点。",
    "detailSub": "{count} 个地点 · 已查看 {seen} 个 · {group}",
    "hiddenTag": "（已隐藏）",
    "pinTooltip": "在游戏地图上标记",
    "unmarkTooltip": "取消已查看或收集",
    "markTooltip": "标为已查看或收集",
    "showMore": "显示更多（剩余 {n} 个）",
    "resultsTitle": "搜索结果（{n}）",
    "resultsEmpty": "未找到标记。",
    "resultsRefine": "请缩小搜索范围以查看其他结果。",
    "fixedCount": "✕ 已标记（{n}）",
    "defaultMarker": "标记",
    "toastCollected": "✓ 已收集：{name}",
    "toastUnmarked": "已取消标记：{name}",
    "toastPinned": "已标记：{name}",
    "toastRemoved": "已移除游戏内标记。",
    "toastCleared": "已清除 {n} 个标记。",
    "playerUnavailable": "无法获取玩家位置。",
    "ps5Offline": "PS5 离线",
    "gameOpen": "游戏运行中",
    "gameClosed": "游戏未运行",
    "bridgeDash": "连接：—",
    "bridgeWait": "等待连接",
    "bridgeReady": "已连接游戏",
    "bridgeLoading": "正在连接游戏",
    "errConfig": "无法加载 config.json，已使用默认配置。",
    "errMarkers": "无法加载 markers.json。",
    "errCalib": "config.json 的校准数据无效，需要三个不共线的点。",
    "errPrefix": "错误：",
    "GAME_NOT_RUNNING": "GTA 6 未运行，请进入故事模式后重试。",
    "BRIDGE_NOT_READY": "游戏连接尚未就绪，可能正在加载或版本不受支持。",
    "INVALID_COORDS": "标记坐标无效。",
    "NOT_SUPPORTED": "当前游戏版本暂不支持此功能。",
    "GAME_IO_ERROR": "无法访问游戏内存，请重试。",
    "NETWORK": "无法连接 PS5，请检查程序是否正在运行。"
},
    pt: {
      searchPlaceholder: 'Buscar segredo, carta, local…',
      clearSearch: 'Limpar busca',
      loadingMarkers: 'Carregando marcadores…',
      selectAll: 'Selecionar todos',
      clearMap: 'Limpar mapa',
      backCats: '\u2190 Categorias',
      viewOnMap: 'Ver no mapa',
      viewOnMapTitle: 'Fechar menu e ver pontos no mapa',
      soloThis: 'Só esta',
      soloAll: 'Todas no mapa',
      soloTitle: 'Alternar entre só esta categoria ou todas no mapa',
      prevBtn: '\u25C0 Anterior',
      nextBtn: 'Próximo \u25B6',
      prevShort: 'Anterior',
      nextShort: 'Próximo',
      collectedBadge: '\u2713 Coletado',
      pinInGame: 'Fixar no jogo',
      unmarkSeen: 'Desmarcar visto',
      onMeBtn: '\u25CE Em mim',
      autoRemove7m: 'Auto-remover 7m',
      hideSeen: 'Ocultar vistos',
      zoomInTitle: 'Aproximar (R2 / +)',
      zoomOutTitle: 'Afastar (L2 / -)',
      centerMeTitle: 'Centralizar em mim (L3 / Triângulo / M)',
      pinCenterTitle: 'Fixar marcador na mira (X / Enter)',
      hudMenu: 'Menu',
      hudLegend: 'Legenda',
      hudMove: 'Mover',
      hudZoom: 'Zoom',
      hudPin: 'Fixar',
      hudMe: 'Em mim',
      hudBack: 'Voltar',
      hudStep: 'Anterior / Próximo',
      hudClearNear: 'No jogo: apagar próximo (10m)',
      shortcutTip: 'No jogo: apaga marcador próximo (10m)',
      mvPin: '\uD83D\uDCCC Fixar',
      mvSeen: '\u2713 Visto',
      mvMark: '\u2713 Marcar',
      mvTapNext: 'Toque em \u25B6 para ver o 1\u00BA ponto',
      noPointsCat: 'Nenhum ponto nesta categoria.',
      stepPrompt: 'Clique em Próximo ou num item abaixo para dar zoom',
      collectedSuffix: ' (já visto/coletado)',
      popupSeen: '\u2713 Já visto / coletado',
      popupPin: 'Fixar marcador no jogo',
      popupMarkSeen: '\u2713 Marcar como visto/coletado',
      popupRemove: 'Remover do jogo',
      popupAutoRemove: 'Auto-remove a {n}m',
      popupFixed: 'Fixo no mapa do jogo',
      summaryMap: '{vis} de {total} no mapa',
      showOnMap: 'Mostrar no mapa',
      hideFromMap: 'Ocultar do mapa',
      exploreCat: 'Filtrar e explorar {name}',
      filterBatchZero: 'Fixar filtro no jogo (0 pendentes)',
      filterBatchZeroHint: 'Selecione ao menos uma categoria com pontos ainda não coletados.',
      filterBatchAll: 'Fixar filtro no jogo ({n})',
      filterBatchAllHint: 'Cria marcadores no jogo para todos os pontos pendentes do filtro.',
      filterBatchNearest: 'Fixar {n} mais próximos do filtro (de {total})',
      filterBatchNearestHint: 'Limite seguro de {max} marcadores simultâneos no jogo (evita travar o GTA 6).',
      catBatchDone: 'Todos já vistos/coletados \u2713',
      catBatchDoneHint: 'Todos os pontos desta categoria já foram coletados.',
      catBatchAll: 'Fixar todos no jogo ({n})',
      catBatchAllHint: 'Cria marcadores no jogo para todos os pontos ainda não coletados.',
      catBatchNext: 'Fixar próximos {n} no jogo (limite {max})',
      catBatchNextHint: 'Limite seguro de {max} marcadores simultâneos no jogo (pula já coletados).',
      batchProgress: 'Fixando {i}/{total}… (clique p/ parar)',
      batchNone: 'Nenhum ponto pendente para fixar.',
      batchLimit: 'Limite de {max} marcadores fixos atingido. Clique em "Fixos" para limpar primeiro.',
      batchStopped: 'Interrompido após {n}: {err}',
      batchDone: '{n} marcador(es) fixado(s) no jogo.',
      detailSub: '{count} pontos · {seen} vistos · {group}',
      hiddenTag: ' (oculto)',
      pinTooltip: 'Fixar no mapa do jogo',
      unmarkTooltip: 'Desmarcar visto/coletado',
      markTooltip: 'Marcar como visto/coletado',
      showMore: 'Mostrar mais ({n} restantes)',
      resultsTitle: 'Resultados ({n})',
      resultsEmpty: 'Nenhum marcador encontrado.',
      resultsRefine: '… refine a busca para ver mais resultados.',
      fixedCount: '\u2715 Fixos ({n})',
      defaultMarker: 'Marcador',
      toastCollected: '\u2713 Coletado: {name}',
      toastUnmarked: 'Desmarcado: {name}',
      toastPinned: 'Fixado: {name}',
      toastRemoved: 'Marcador removido do jogo.',
      toastCleared: 'Marcadores removidos ({n}).',
      playerUnavailable: 'Posição do jogador indisponível.',
      ps5Offline: 'PS5 offline',
      gameOpen: 'Jogo aberto',
      gameClosed: 'Jogo fechado',
      bridgeDash: 'Ponte: —',
      bridgeWait: 'Ponte: aguardando',
      bridgeReady: 'Ponte pronta',
      bridgeLoading: 'Ponte carregando',
      errConfig: 'Não foi possível carregar config.json; usando padrões.',
      errMarkers: 'Não foi possível carregar markers.json.',
      errCalib: 'Calibração inválida no config.json (precisa de 3 pontos não alinhados).',
      errPrefix: 'Erro: ',
      GAME_NOT_RUNNING: 'O GTA 6 não está aberto. Abra o jogo no modo história e tente de novo.',
      BRIDGE_NOT_READY: 'A ponte com o jogo ainda não está pronta (carregando ou versão do jogo não suportada).',
      INVALID_COORDS: 'Coordenadas inválidas para o marcador.',
      NOT_SUPPORTED: 'Essa função ainda não é suportada nesta versão do jogo.',
      GAME_IO_ERROR: 'Falha ao acessar a memória do jogo. Tente de novo.',
      NETWORK: 'Sem conexão com o PS5. Verifique se o payload está rodando.'
    },
    en: {
      searchPlaceholder: 'Search secret, card, location…',
      clearSearch: 'Clear search',
      loadingMarkers: 'Loading markers…',
      selectAll: 'Select all',
      clearMap: 'Clear map',
      backCats: '\u2190 Categories',
      viewOnMap: 'View on map',
      viewOnMapTitle: 'Close menu and view points on map',
      soloThis: 'Only this',
      soloAll: 'All on map',
      soloTitle: 'Toggle between this category only or all on map',
      prevBtn: '\u25C0 Prev',
      nextBtn: 'Next \u25B6',
      prevShort: 'Prev',
      nextShort: 'Next',
      collectedBadge: '\u2713 Collected',
      pinInGame: 'Pin in game',
      unmarkSeen: 'Unmark seen',
      onMeBtn: '\u25CE On me',
      autoRemove7m: 'Auto-remove 7m',
      hideSeen: 'Hide seen',
      zoomInTitle: 'Zoom in (R2 / +)',
      zoomOutTitle: 'Zoom out (L2 / -)',
      centerMeTitle: 'Center on me (L3 / Triangle / M)',
      pinCenterTitle: 'Pin marker at reticle (X / Enter)',
      hudMenu: 'Menu',
      hudLegend: 'Legend',
      hudMove: 'Pan',
      hudZoom: 'Zoom',
      hudPin: 'Pin',
      hudMe: 'On me',
      hudBack: 'Back',
      hudStep: 'Prev / Next',
      hudClearNear: 'In-game: clear nearest (10m)',
      shortcutTip: 'In-game: removes nearest marker (10m)',
      mvPin: '\uD83D\uDCCC Pin',
      mvSeen: '\u2713 Seen',
      mvMark: '\u2713 Mark',
      mvTapNext: 'Tap \u25B6 to view the 1st point',
      noPointsCat: 'No points in this category.',
      stepPrompt: 'Click Next or an item below to zoom in',
      collectedSuffix: ' (seen/collected)',
      popupSeen: '\u2713 Seen / collected',
      popupPin: 'Pin marker in game',
      popupMarkSeen: '\u2713 Mark as seen/collected',
      popupRemove: 'Remove from game',
      popupAutoRemove: 'Auto-removes at {n}m',
      popupFixed: 'Pinned on game map',
      summaryMap: '{vis} of {total} on map',
      showOnMap: 'Show on map',
      hideFromMap: 'Hide from map',
      exploreCat: 'Filter & explore {name}',
      filterBatchZero: 'Pin filter in game (0 pending)',
      filterBatchZeroHint: 'Select at least one category with uncollected points.',
      filterBatchAll: 'Pin filter in game ({n})',
      filterBatchAllHint: 'Creates in-game markers for all pending points in the filter.',
      filterBatchNearest: 'Pin {n} nearest from filter (of {total})',
      filterBatchNearestHint: 'Safe limit of {max} simultaneous in-game markers (prevents crashing GTA 6).',
      catBatchDone: 'All seen/collected \u2713',
      catBatchDoneHint: 'All points in this category have already been collected.',
      catBatchAll: 'Pin all in game ({n})',
      catBatchAllHint: 'Creates in-game markers for all uncollected points.',
      catBatchNext: 'Pin next {n} in game (limit {max})',
      catBatchNextHint: 'Safe limit of {max} simultaneous in-game markers (skips collected).',
      batchProgress: 'Pinning {i}/{total}… (click to stop)',
      batchNone: 'No pending points to pin.',
      batchLimit: 'Limit of {max} pinned markers reached. Click "Pinned" to clear first.',
      batchStopped: 'Stopped after {n}: {err}',
      batchDone: '{n} marker(s) pinned in game.',
      detailSub: '{count} points · {seen} seen · {group}',
      hiddenTag: ' (hidden)',
      pinTooltip: 'Pin on game map',
      unmarkTooltip: 'Unmark seen/collected',
      markTooltip: 'Mark as seen/collected',
      showMore: 'Show more ({n} remaining)',
      resultsTitle: 'Results ({n})',
      resultsEmpty: 'No markers found.',
      resultsRefine: '… refine your search for more results.',
      fixedCount: '\u2715 Pinned ({n})',
      defaultMarker: 'Marker',
      toastCollected: '\u2713 Collected: {name}',
      toastUnmarked: 'Unmarked: {name}',
      toastPinned: 'Pinned: {name}',
      toastRemoved: 'Marker removed from game.',
      toastCleared: 'Markers cleared ({n}).',
      playerUnavailable: 'Player position unavailable.',
      ps5Offline: 'PS5 offline',
      gameOpen: 'Game running',
      gameClosed: 'Game closed',
      bridgeDash: 'Bridge: —',
      bridgeWait: 'Bridge: waiting',
      bridgeReady: 'Bridge ready',
      bridgeLoading: 'Bridge loading',
      errConfig: 'Could not load config.json; using defaults.',
      errMarkers: 'Could not load markers.json.',
      errCalib: 'Invalid calibration in config.json (needs 3 non-collinear points).',
      errPrefix: 'Error: ',
      GAME_NOT_RUNNING: 'GTA 6 is not running. Open the game in story mode and try again.',
      BRIDGE_NOT_READY: 'Game bridge is not ready yet (loading or unsupported game version).',
      INVALID_COORDS: 'Invalid coordinates for marker.',
      NOT_SUPPORTED: 'This feature is not supported in this game version yet.',
      GAME_IO_ERROR: 'Failed to access game memory. Please try again.',
      NETWORK: 'No connection to PS5. Check if the payload is running.'
    }
  };

  var GROUP_PT_TO_EN = {
    'Todos': 'All',
    'Segredos': 'Secrets',
    'Colecionáveis': 'Collectibles',
    'Crime': 'Crime',
    'Atividades': 'Activities',
    'Lugares': 'Places',
    'Outros': 'Other'
  };

  // Fallback EN names if markers.json was generated before bilingual fields
  var CAT_EN = {
    easteregg: ['Secrets & Easter Eggs', 'Easter Egg', 'Secrets'],
    package: ['Hidden Packages', 'Hidden Package', 'Secrets'],
    treasure: ['Treasures', 'Treasure', 'Secrets'],
    underwater: ['Underwater Discoveries', 'Underwater', 'Secrets'],
    bottle: ['Messages in a Bottle', 'Bottle', 'Secrets'],
    card: ['Collectible Cards', 'Card', 'Collectibles'],
    loot: ['Yellow Loot Boxes', 'Loot Box', 'Collectibles'],
    scoop: ['SCOOP Containers', 'SCOOP', 'Collectibles'],
    meteorite: ['Meteorites', 'Meteorite', 'Collectibles'],
    flamingo: ['Cocaine Flamingos', 'Flamingo', 'Collectibles'],
    waink: ['WAiNK Scans', 'WAiNK', 'Collectibles'],
    magazine: ['Magazines, Books & Comics', 'Magazine/Book', 'Collectibles'],
    bookswap: ['Book Swaps', 'Book Swap', 'Collectibles'],
    playlist: ['Unique Playlists', 'Playlist', 'Collectibles'],
    streetart: ['Ahol Street Art', 'Street Art', 'Collectibles'],
    mural: ['1010 Murals', '1010 Mural', 'Collectibles'],
    clothing: ['Clothing Pickups', 'Clothing', 'Collectibles'],
    doubloon: ['Doubloons', 'Doubloon', 'Collectibles'],
    watch: ['Luxury Watches', 'Luxury Watch', 'Collectibles'],
    vehicle: ['Standout Vehicles', 'Vehicle', 'Collectibles'],
    kenton: ['Kenton Sets', 'Kenton', 'Collectibles'],
    weapon: ['Weapon Pickups', 'Weapon', 'Crime'],
    safe: ['Safes', 'Safe', 'Crime'],
    bank: ['Banks & Vaults', 'Bank', 'Crime'],
    smash: ["Smash 'n' Grabs", "Smash 'n' Grab", 'Crime'],
    store: ['Stores to Stick Up', 'Stick Up', 'Crime'],
    towatm: ['Towable ATMs', 'Towable ATM', 'Crime'],
    gang: ['Gang Operations', 'Gang Op', 'Crime'],
    fence: ["Fences & Pay 'n' Spray", 'Fence', 'Crime'],
    kittylab: ['Kitty Litter Labs', 'Kitty Lab', 'Crime'],
    payday: ['Payday Loans', 'Payday', 'Crime'],
    event: ['Random Events', 'Event', 'Activities'],
    stunt: ['Stunts & Stunt Jumps', 'Stunt Jump', 'Activities'],
    bridge: ['Under the Bridge', 'Bridge', 'Activities'],
    knife: ['Knife Flights', 'Knife Flight', 'Activities'],
    basejump: ['BASE Jumps & Parachuting', 'BASE Jump', 'Activities'],
    race: ['Races', 'Race', 'Activities'],
    drone: ['Drone Time Trials', 'Drone', 'Activities'],
    hoop: ['Basketball Hoops', 'Basketball', 'Activities'],
    hunting: ['Hunting', 'Hunting', 'Activities'],
    fishing: ['Fishing Spots', 'Fishing', 'Activities'],
    arcade: ['Video Games, Pool & Mini Golf', 'Arcade', 'Activities'],
    range: ['Shooting Ranges', 'Shooting Range', 'Activities'],
    meditation: ['Meditation Spots', 'Meditation', 'Activities'],
    bret: ["Bret's Target Decks", "Bret's Target", 'Activities'],
    safehouse: ['Safehouses', 'Safehouse', 'Places'],
    shop: ['Shops & Services', 'Shop', 'Places'],
    food: ['Food, Bars & Clubs', 'Food/Bar', 'Places'],
    transport: ['Transport', 'Transport', 'Places'],
    building: ['Buildings & Landmarks', 'Landmark', 'Places'],
    civic: ['Police, Hospitals & Gov', 'Civic', 'Places'],
    leisure: ['Leisure & Sport', 'Leisure', 'Places'],
    hotel: ['Hotels', 'Hotel', 'Places'],
    nature: ['Natural Features', 'Nature', 'Places'],
    other: ['Other', 'Other', 'Secrets']
  };

  var CAT_ZH = {
    "easteregg": "秘密与彩蛋",
    "package": "隐藏包裹",
    "treasure": "宝藏",
    "underwater": "水下发现",
    "bottle": "漂流瓶",
    "card": "收藏卡片",
    "loot": "黄色战利品箱",
    "scoop": "SCOOP 集装箱",
    "meteorite": "陨石",
    "flamingo": "可卡因火烈鸟",
    "waink": "WAiNK 扫描点",
    "magazine": "杂志、书籍与漫画",
    "bookswap": "图书交换点",
    "playlist": "独家歌单",
    "streetart": "Ahol 街头艺术",
    "mural": "1010 壁画",
    "clothing": "服装拾取点",
    "doubloon": "金币",
    "watch": "奢华腕表",
    "vehicle": "特色载具",
    "kenton": "Kenton 套装",
    "weapon": "武器拾取点",
    "safe": "保险箱",
    "bank": "银行与金库",
    "smash": "砸抢目标",
    "store": "可抢劫商店",
    "towatm": "可拖走的自动取款机",
    "gang": "帮派活动",
    "fence": "销赃点与喷漆店",
    "kittylab": "猫砂实验室",
    "payday": "短期贷款",
    "event": "随机事件",
    "stunt": "特技与飞车跳跃",
    "bridge": "桥下飞行",
    "knife": "侧飞挑战",
    "basejump": "定点跳伞与高空跳伞",
    "race": "竞速比赛",
    "drone": "无人机计时赛",
    "hoop": "篮球架",
    "hunting": "狩猎",
    "fishing": "钓鱼点",
    "arcade": "电玩、台球与迷你高尔夫",
    "range": "射击场",
    "meditation": "冥想点",
    "bret": "Bret 射击靶场",
    "safehouse": "安全屋",
    "shop": "商店与服务",
    "food": "餐饮、酒吧与夜店",
    "transport": "交通设施",
    "building": "建筑与地标",
    "civic": "警局、医院与政府机构",
    "leisure": "休闲与运动",
    "hotel": "酒店",
    "nature": "自然景观",
    "other": "其他"
};
  var GROUP_ZH = {'Todos':'全部','Segredos':'秘密','Colecionáveis':'收藏品','Crime':'犯罪','Atividades':'活动','Lugares':'地点','Outros':'其他'};
  var TERMS_ZH = {
    "Random event": "随机事件",
    "Standout vehicle": "特色载具",
    "Yellow Loot Box": "黄色战利品箱",
    "Hidden package": "隐藏包裹",
    "Safe": "保险箱",
    "Meteorite": "陨石",
    "Bus stop": "公交站",
    "Easter Egg": "彩蛋",
    "Weapon pickup": "武器拾取点",
    "Scoop Container": "SCOOP集装箱",
    "Under the bridge": "桥下飞行",
    "Street food": "街头小吃",
    "Magazine": "杂志",
    "Stunt jump": "特技跳跃",
    "Bar": "酒吧",
    "EV charger": "电动车充电桩",
    "Unique Weapon": "独特武器",
    "Café and takeout": "咖啡与外卖",
    "Ahol Street Art": "Ahol街头艺术",
    "Basketball hoop": "篮球架",
    "Open it with the Cut-Off Tool.": "使用切割工具打开。",
    "Clothing Pickups": "服装拾取点",
    "Hunting": "狩猎",
    "Doubloon": "金币",
    "Cocaine Flamingo": "可卡因火烈鸟",
    "Convenience store": "便利店",
    "WAiNK curiosity": "WAiNK奇观",
    "Clothes shop": "服装店",
    "Landmark": "地标",
    "Treasure": "宝藏",
    "Gas station": "加油站",
    "Helipad": "直升机停机坪",
    "Race": "竞速比赛",
    "Drone race": "无人机竞速",
    "Gang operation": "帮派活动",
    "Knife flight": "侧飞挑战",
    "Fishing spot": "钓鱼点",
    "Parachuting": "跳伞",
    "Luxury Watch": "奢华腕表",
    "Food and drink": "餐饮",
    "Parking Garage": "停车场",
    "Smash 'n' Grab": "砸抢",
    "ATM": "自动取款机",
    "Underwater discovery": "水下发现",
    "Station": "车站",
    "Arcade": "电玩厅",
    "WAiNK landmark": "WAiNK地标",
    "Vehicle request": "载具请求",
    "Vice City": "罪恶都市",
    "Vice Beach": "罪恶海滩",
    "Fragment": "碎片",
    "Gold Doubloon": "金币",
    "Electric Vehicle Charger": "电动车充电桩",
    "Street Food Vendor": "街头小吃摊",
    "roof": "屋顶",
    "Scuba Gear": "潜水装备",
    "phone box": "电话亭",
    "rooftop": "天台",
    "Mailbox": "邮箱",
    "Cafe": "咖啡馆",
    "Scuba Gear (dock)": "潜水装备（码头）",
    "Baseball Bat": "棒球棍",
    "garage": "车库",
    "Office Safe": "办公室保险箱",
    "Molotov Cocktails (crate)": "燃烧瓶（箱装）"
};
  function termZh(v) {
    if (/^(Area|Área): /.test(v)) return '区域：' + termZh(v.slice(6));
    return Object.prototype.hasOwnProperty.call(TERMS_ZH,v) ? TERMS_ZH[v] : v.replace(/ card$/, '卡片');
  }
  function titleZh(cat,raw) {
    if (!cat || !CAT_ZH[cat.id]) return raw;
    var i = raw.indexOf(': ');
    return CAT_ZH[cat.id] + '：' + termZh(i < 0 ? raw : raw.slice(i+2));
  }
  function descZh(data) {
    return (data.description_en || data.description || '').split(' · ').map(termZh).join(' · ');
  }

  function t(key, vars) {
    var dict = I18N[lang] || I18N.pt;
    var s = (dict[key] !== undefined) ? dict[key] : (I18N.pt[key] !== undefined ? I18N.pt[key] : key);
    if (vars) {
      for (var k in vars) {
        if (vars.hasOwnProperty(k)) s = s.split('{' + k + '}').join(String(vars[k]));
      }
    }
    return s;
  }

  function catName(cat) {
    if (!cat) return '';
    if (lang === 'zh') return CAT_ZH[cat.id] || cat.nameEn || cat.name;
    return lang === 'en' ? (cat.nameEn || cat.name) : cat.name;
  }

  function catGroupLabel(cat) {
    if (!cat) return '';
    if (lang === 'zh') return groupLabel(cat.group);
    return lang === 'en' ? (cat.groupEn || GROUP_PT_TO_EN[cat.group] || cat.group) : cat.group;
  }

  function groupLabel(grpPt) {
    if (lang === 'zh') return GROUP_ZH[grpPt] || grpPt;
    return lang === 'en' ? (GROUP_PT_TO_EN[grpPt] || grpPt) : grpPt;
  }

  function markerBaseName(m) {
    var raw = (m && m.data && (m.data.name || m.data.id)) || '';
    if (lang === 'zh') return titleZh(m && m.data && catById[m.data.category], raw);
    if (lang !== 'en') return raw;
    var cat = m && m.data && catById[m.data.category];
    if (cat && cat.shortName && cat.shortEn) {
      var pref = cat.shortName + ': ';
      if (raw.indexOf(pref) === 0) return cat.shortEn + ': ' + raw.slice(pref.length);
    }
    return raw;
  }

  function markerDesc(m) {
    if (!m || !m.data) return '';
    if (lang === 'zh') return descZh(m.data);
    if (lang === 'en') {
      if (m.data.description_en) return m.data.description_en;
      return (m.data.description || '').replace(/Área:\s*/g, 'Area: ');
    }
    return m.data.description || '';
  }

  function markerBlipDesc(m) {
    var d = markerDesc(m);
    if (!d) return '';
    var parts = d.split(' · ');
    var out = '';
    if (parts.length > 1) {
      var first = parts[0];
      var keepFirst = first.indexOf('区域：') === 0 || first.indexOf('Área:') === 0 || first.indexOf('Area:') === 0;
      out = (keepFirst ? parts : parts.slice(1)).join(' · ');
    } else {
      if (d.indexOf('区域：') === 0 || d.indexOf('Área:') === 0 || d.indexOf('Area:') === 0 || d.length > 32 || /[.!?,;]/.test(d)) {
        out = d;
      }
    }
    out = out.replace(/[\r\n]+/g, ' ').replace(/^\s+|\s+$/g, '');
    if (out.length > 180) {
      var cut = out.lastIndexOf(' ', 177);
      out = out.slice(0, cut > 120 ? cut : 177) + '...';
    }
    return out;
  }

  var cfg = DEFAULT_CONFIG;
  var calib = null;           // { toPx: [a,b,c,d,e,f], toWorld: [...] }
  var map = null;
  var maxZoom = 4;
  var categories = [];        // [{id,name,shortName,group,icon,color,count}]
  var catById = {};
  var markers = [];           // [{data, leaflet, norm, nameNorm}]
  var markerById = {};        // marker id -> marker
  var markersByCat = {};      // cat id -> [marker, ...]
  var hidden = {};            // category id -> true when filtered out
  var collected = {};         // marker id -> true when seen/collected
  var blipToMarkerId = {};    // blip handle -> marker id
  var lastCollectedSeq = 0;
  var collectedSyncedOnce = false;
  var activeGroup = 'Todos';
  var activeCatId = null;     // when exploring a category
  var activeCatSolo = true;   // whether exploring a category isolates it on the map
  var activeCatIdx = -1;      // current item index in activeCatId
  var activeCatLimit = 60;    // paginated list size for PS5 browser performance
  var batchRunning = false;
  var batchCancel = false;
  var batchMode = null;       // 'cat' or 'filter'
  var MAX_GAME_MARKERS = 64;

  var state = { gameRunning: false, bridgeReady: false, caps: {}, player: null, autoRemoveNear: false, hideCollected: false };
  var playerMarker = null;
  var gameMarkers = {};       // blip id -> { data, leaflet }
  var playerBusy = false;
  var markersBusy = false;
  var AUTO_REMOVE_DIST = 7;

  // ------------------------------------------------------------ helpers
  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.appendChild(document.createTextNode(String(text)));
    return e;
  }

  function request(method, path, body, cb) {
    var xhr = new XMLHttpRequest();
    var done = false;
    function finish(err, data) { if (!done) { done = true; cb(err, data); } }
    try {
      var url = BASE + path;
      if (method === 'GET' && path.indexOf('/api/') === 0) {
        url += (url.indexOf('?') === -1 ? '?_t=' : '&_t=') + Date.now();
      }
      xhr.open(method, url, true);
      xhr.timeout = 8000;
      if (body !== null && body !== undefined) xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status === 0) { finish('NETWORK'); return; }
        var data = null;
        try { data = JSON.parse(xhr.responseText); } catch (e) { finish('HTTP_' + xhr.status); return; }
        if (xhr.status >= 400 && !(data && data.error)) { finish('HTTP_' + xhr.status); return; }
        finish(null, data);
      };
      xhr.ontimeout = function () { finish('NETWORK'); };
      xhr.onerror = function () { finish('NETWORK'); };
      xhr.send(body !== null && body !== undefined ? JSON.stringify(body) : null);
    } catch (e) {
      finish('NETWORK');
    }
  }

  function loadStore() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) || {} : {};
    } catch (e) { return {}; }
  }

  function collectedIdsList() {
    var col = [];
    for (var c in collected) if (collected.hasOwnProperty(c) && collected[c]) col.push(c);
    return col;
  }

  function saveStore() {
    try {
      var h = [];
      for (var k in hidden) if (hidden.hasOwnProperty(k) && hidden[k]) h.push(k);
      window.localStorage.setItem(STORE_KEY, JSON.stringify({
        hidden: h,
        collected: collectedIdsList(),
        hideCollected: state.hideCollected,
        autoRemoveNear: state.autoRemoveNear,
        autoRemoveV2: true,
        lang: lang, zhEdition: true
      }));
    } catch (e) { /* private mode / disabled storage: ignore */ }
  }

  var saveCollectedTimer = 0;
  function saveCollectedToServer() {
    clearTimeout(saveCollectedTimer);
    saveCollectedTimer = setTimeout(function () {
      request('POST', '/api/collected', { ok: true, ids: collectedIdsList() }, function () {});
    }, 250);
  }

  function loadCollectedFromServer(cb) {
    request('GET', '/api/collected', null, function (err, res) {
      if (!err && res && res.ids && typeof res.ids.length === 'number') {
        var changed = false;
        for (var i = 0; i < res.ids.length; i++) {
          if (res.ids[i]) {
            var id = String(res.ids[i]);
            if (!collected[id]) {
              collected[id] = true;
              changed = true;
              if (markerById[id]) applyMarkerStyle(markerById[id]);
            }
          }
        }
        if (changed) {
          if (markers.length && map) {
            applyFilters();
            if (activeCatId) {
              updateDetailSub();
              renderCategoryItems();
              updateStepperUi();
              updateBatchButton();
            } else {
              renderCategories();
              updateFilterBatchButton();
            }
            if (!$('view-search').hidden) renderResults();
          } else {
            saveStore();
          }
        }
      }
      if (cb) cb();
    });
  }

  function normalize(s) {
    s = String(s || '').toLowerCase();
    if (s.normalize) {
      try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* ignore */ }
    }
    return s;
  }

  function fmt(n) { return (Math.round(n * 10) / 10).toFixed(1); }

  function fmtInt(n) {
    var s = String(Math.round(n));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'pt' ? '.' : ',');
  }

  function displayName(m) {
    var base = markerBaseName(m);
    if (m && m.data && collected[m.data.id]) return base + t('collectedSuffix');
    return base;
  }

  var toastTimer = 0;
  function toast(kind, text) {
    var box = $('toasts');
    var div = el('div', 'toast toast-' + kind, text);
    while (box.childNodes.length >= 3) box.removeChild(box.firstChild);
    box.appendChild(div);
    toastTimer++;
    setTimeout(function () {
      div.className += ' toast-hide';
      setTimeout(function () { if (div.parentNode) div.parentNode.removeChild(div); }, 400);
    }, kind === 'err' ? 5000 : 3200);
  }

  function errorText(code) {
    var dict = I18N[lang] || I18N.pt;
    return dict[code] || (t('errPrefix') + code);
  }

  function countGameMarkers() {
    var count = 0;
    for (var k in gameMarkers) if (gameMarkers.hasOwnProperty(k)) count++;
    return count;
  }

  // ------------------------------------------------------------ calibration (affine)
  function solve3(A, b) {
    var M = [
      [A[0][0], A[0][1], A[0][2], b[0]],
      [A[1][0], A[1][1], A[1][2], b[1]],
      [A[2][0], A[2][1], A[2][2], b[2]]
    ];
    var i, j, k;
    for (i = 0; i < 3; i++) {
      var piv = i;
      for (j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[piv][i])) piv = j;
      if (Math.abs(M[piv][i]) < 1e-12) return null;
      var tmp = M[i]; M[i] = M[piv]; M[piv] = tmp;
      for (j = i + 1; j < 3; j++) {
        var f = M[j][i] / M[i][i];
        for (k = i; k < 4; k++) M[j][k] -= f * M[i][k];
      }
    }
    var x = [0, 0, 0];
    for (i = 2; i >= 0; i--) {
      var s = M[i][3];
      for (j = i + 1; j < 3; j++) s -= M[i][j] * x[j];
      x[i] = s / M[i][i];
    }
    return x;
  }

  function fitAffine(src, dst) {
    var AtA = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], Atx = [0, 0, 0], Aty = [0, 0, 0];
    for (var n = 0; n < src.length; n++) {
      var row = [src[n][0], src[n][1], 1];
      for (var i = 0; i < 3; i++) {
        for (var j = 0; j < 3; j++) AtA[i][j] += row[i] * row[j];
        Atx[i] += row[i] * dst[n][0];
        Aty[i] += row[i] * dst[n][1];
      }
    }
    var cx = solve3(AtA, Atx), cy = solve3(AtA, Aty);
    if (!cx || !cy) return null;
    return [cx[0], cx[1], cx[2], cy[0], cy[1], cy[2]];
  }

  function invertAffine(m) {
    var det = m[0] * m[4] - m[1] * m[3];
    if (Math.abs(det) < 1e-12) return null;
    var ia = m[4] / det, ib = -m[1] / det, id = -m[3] / det, ie = m[0] / det;
    return [ia, ib, -(ia * m[2] + ib * m[5]), id, ie, -(id * m[2] + ie * m[5])];
  }

  function buildCalibration(points) {
    var size = (cfg.tiles.tileSize || 256) * Math.pow(2, maxZoom);
    var w = [], p = [];
    for (var i = 0; points && i < points.length; i++) {
      var pt = points[i];
      if (pt && pt.map && pt.world) { p.push(pt.map); w.push(pt.world); }
    }
    var toPx = w.length >= 3 ? fitAffine(w, p) : null;
    var toWorld = toPx ? invertAffine(toPx) : null;
    if (!toPx || !toWorld) {
      toast('err', t('errCalib'));
      toPx = [1, 0, size / 2, 0, -1, size / 2];
      toWorld = invertAffine(toPx);
    }
    return { toPx: toPx, toWorld: toWorld };
  }

  function worldToPixel(x, y) {
    var m = calib.toPx;
    return [m[0] * x + m[1] * y + m[2], m[3] * x + m[4] * y + m[5]];
  }

  function pixelToWorld(px, py) {
    var m = calib.toWorld;
    return [m[0] * px + m[1] * py + m[2], m[3] * px + m[4] * py + m[5]];
  }

  function worldToMap(x, y) {
    var p = worldToPixel(x, y);
    return map.unproject([p[0], p[1]], maxZoom);
  }

  function mapToWorld(latlng) {
    var p = map.project(latlng, maxZoom);
    return pixelToWorld(p.x, p.y);
  }

  function headingToScreen(h) {
    var r = h * Math.PI / 180;
    var dx = -Math.sin(r), dy = Math.cos(r);
    var m = calib.toPx;
    var px = m[0] * dx + m[1] * dy, py = m[3] * dx + m[4] * dy;
    return Math.atan2(px, -py) * 180 / Math.PI;
  }

  // ------------------------------------------------------------ map
  function initMap() {
    var t = cfg.tiles || DEFAULT_CONFIG.tiles;
    maxZoom = typeof t.maxZoom === 'number' ? t.maxZoom : 4;
    var minZoom = typeof t.minZoom === 'number' ? t.minZoom : 0;
    var displayMax = typeof t.maxDisplayZoom === 'number' ? t.maxDisplayZoom : maxZoom + 2;
    var tileSize = t.tileSize || 256;
    var size = tileSize * Math.pow(2, maxZoom);

    map = L.map('map', {
      crs: L.CRS.Simple,
      minZoom: minZoom,
      maxZoom: displayMax,
      zoomControl: false,
      keyboard: false,
      attributionControl: false,
      zoomSnap: 1,
      inertia: true,
      tap: false
    });
    var pb = t.bounds && t.bounds.length === 2 ? t.bounds : [[0, 0], [size, size]];
    var bounds = L.latLngBounds(map.unproject([pb[0][0], pb[1][1]], maxZoom), map.unproject([pb[1][0], pb[0][1]], maxZoom));
    map.setMaxBounds(bounds.pad(0.25));
    if (t.background) {
      $('map').style.background = String(t.background).replace(/[^#0-9a-zA-Z(),. ]/g, '');
    }

    var path = String(t.path || 'tiles/{z}/{x}/{y}.png').replace(/^\/+/, '');
    L.tileLayer(BASE + '/' + path, {
      tileSize: tileSize,
      minZoom: minZoom,
      maxZoom: displayMax,
      maxNativeZoom: maxZoom,
      minNativeZoom: typeof t.minNativeZoom === 'number' ? t.minNativeZoom : minZoom,
      zoomOffset: typeof t.zoomOffset === 'number' ? t.zoomOffset : 0,
      noWrap: true,
      bounds: bounds,
      keepBuffer: 4
    }).addTo(map);

    if (cfg.attribution) {
      L.control.attribution({ position: 'topright', prefix: 'Leaflet' }).addAttribution(String(cfg.attribution).replace('Mapa e marcadores:', '地图与标记：').replace(' e colaboradores, ', ' 及贡献者，').replace('(convertido)', '（已转换）')).addTo(map);
    }

    map.fitBounds(bounds);
    calib = buildCalibration(cfg.calibration && cfg.calibration.points);

    map.on('move zoomend', updateCoords);
    updateCoords();
  }

  function updateCoords() {
    if (!map || !calib) return;
    var w = mapToWorld(map.getCenter());
    var txt = 'X ' + fmt(w[0]) + '  Y ' + fmt(w[1]) + (lang === 'zh' ? '  · 缩放 ' : '  · zoom ') + map.getZoom();
    if (CALIB_MODE) {
      var px = map.project(map.getCenter(), maxZoom);
      txt += '  · pixel ' + fmt(px.x) + ', ' + fmt(px.y);
    }
    $('coords').textContent = txt;
  }

  // ------------------------------------------------------------ calibration helper (?calib=1)
  var calibPoints = [];
  function initCalibPanel() {
    if (!CALIB_MODE) return;
    var sec = el('div', 'calib');
    sec.appendChild(el('div', 'section-title', '地图校准'));
    var add = el('button', 'btn btn-sm btn-wide', '记录校准点');
    var clr = el('button', 'btn btn-sm btn-wide', '清除校准点');
    var out = document.createElement('textarea');
    out.className = 'calib-out';
    out.setAttribute('readonly', 'readonly');
    out.setAttribute('tabindex', '0');
    add.type = clr.type = 'button';
    function render() { out.value = JSON.stringify({ points: calibPoints }, null, 1); }
    add.onclick = function () {
      if (!state.player) { toast('err', t('playerUnavailable')); return; }
      var px = map.project(map.getCenter(), maxZoom);
      calibPoints.push({ map: [Math.round(px.x * 10) / 10, Math.round(px.y * 10) / 10],
                         world: [Math.round(state.player.x * 100) / 100, Math.round(state.player.y * 100) / 100] });
      render();
      toast('ok', '已记录第 ' + calibPoints.length + ' 个校准点。');
    };
    clr.onclick = function () { calibPoints = []; render(); };
    sec.appendChild(add);
    sec.appendChild(clr);
    sec.appendChild(out);
    var body = $('panel-body');
    body.insertBefore(sec, body.firstChild);
    render();
  }

  function panBy(dx, dy) {
    var step = (cfg.ui && cfg.ui.panStepPx) || 200;
    map.panBy([dx * step, dy * step]);
  }

  // ------------------------------------------------------------ GTA 6 icon atlas (8x7 grid, 64x64 cells)
  var ATLAS_COLS = 8;
  var ATLAS_ROWS = 7;
  var ATLAS_CELL = 64;
  var ATLAS_URL = BASE + '/static/icons_atlas.png';
  var CAT_ATLAS = {
    easteregg: 0, package: 1, treasure: 2, underwater: 3, bottle: 4, card: 5, loot: 6, scoop: 7,
    meteorite: 8, flamingo: 9, waink: 10, magazine: 11, bookswap: 12, playlist: 13, streetart: 14, mural: 15,
    clothing: 16, doubloon: 17, watch: 18, vehicle: 19, kenton: 20, weapon: 21, safe: 22, bank: 23,
    smash: 24, store: 25, towatm: 26, gang: 27, fence: 28, kittylab: 29, payday: 30, event: 31,
    stunt: 32, bridge: 33, knife: 34, basejump: 35, race: 36, drone: 37, hoop: 38, hunting: 39,
    fishing: 40, arcade: 41, range: 42, meditation: 43, bret: 44, safehouse: 45, shop: 46, food: 47,
    transport: 48, building: 49, civic: 50, leisure: 51, hotel: 52, nature: 53, other: 54
  };

  var atlasImg = new Image();
  var atlasReady = false;
  atlasImg.onload = function () {
    atlasReady = true;
    scheduleCanvasRedraw();
  };
  atlasImg.src = ATLAS_URL;

  function atlasIndex(catId) {
    var idx = CAT_ATLAS[catId];
    return typeof idx === 'number' ? idx : CAT_ATLAS.other;
  }

  function atlasBgPos(idx) {
    var col = idx % ATLAS_COLS;
    var row = Math.floor(idx / ATLAS_COLS);
    var xPct = (col / (ATLAS_COLS - 1)) * 100;
    var yPct = (row / (ATLAS_ROWS - 1)) * 100;
    return xPct.toFixed(4) + '% ' + yPct.toFixed(4) + '%';
  }

  function setCatBadge(node, cat) {
    if (!node) return;
    var idx = atlasIndex(cat && cat.id);
    node.innerHTML = '';
    node.style.backgroundColor = 'transparent';
    node.style.backgroundImage = 'url("' + ATLAS_URL + '")';
    node.style.backgroundSize = (ATLAS_COLS * 100) + '% ' + (ATLAS_ROWS * 100) + '%';
    node.style.backgroundPosition = atlasBgPos(idx);
    node.style.backgroundRepeat = 'no-repeat';
  }

  // Canvas renderer for 9,000+ official GTA 6 atlas icons at 60fps
  var spriteRedrawTimer = 0;
  function scheduleCanvasRedraw() {
    if (spriteRedrawTimer || !canvasRenderer) return;
    spriteRedrawTimer = setTimeout(function () {
      spriteRedrawTimer = 0;
      if (canvasRenderer && canvasRenderer._redraw) canvasRenderer._redraw();
    }, 25);
  }

  function drawSeenTick(ctx, x, y, r) {
    var br = Math.max(4.5, r * 0.36);
    var cx = x + r * 0.62;
    var cy = y + r * 0.62;
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, br, 0, Math.PI * 2, false);
    ctx.fillStyle = '#16a34a';
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, br * 0.22);
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - br * 0.45, cy + br * 0.02);
    ctx.lineTo(cx - br * 0.12, cy + br * 0.38);
    ctx.lineTo(cx + br * 0.48, cy - br * 0.34);
    ctx.lineWidth = Math.max(1.4, br * 0.26);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
  }

  var IconCanvas = L.Canvas.extend({
    _updateCircle: function (layer) {
      if (!this._drawing || layer._empty()) return;
      var p = layer._point;
      var ctx = this._ctx;
      var r = Math.max(Math.round(layer._radius), 1);
      var opts = layer.options || {};
      if (atlasReady && opts.catId) {
        var idx = atlasIndex(opts.catId);
        var sx = (idx % ATLAS_COLS) * ATLAS_CELL;
        var sy = Math.floor(idx / ATLAS_COLS) * ATLAS_CELL;
        var isSeen = !!opts.isSeen;
        ctx.save();
        if (isSeen) ctx.globalAlpha = 0.42;
        ctx.drawImage(atlasImg, sx, sy, ATLAS_CELL, ATLAS_CELL, p.x - r, p.y - r, r * 2, r * 2);
        ctx.restore();
        if (isSeen) drawSeenTick(ctx, p.x, p.y, r);
        return;
      }
      L.Canvas.prototype._updateCircle.call(this, layer);
    }
  });

  // ------------------------------------------------------------ markers
  function poiIcon(cat) {
    var idx = atlasIndex(cat && cat.id);
    var style = 'background-image:url(\'' + escapeAttr(ATLAS_URL) + '\');' +
      'background-size:' + (ATLAS_COLS * 100) + '% ' + (ATLAS_ROWS * 100) + '%;' +
      'background-position:' + atlasBgPos(idx) + ';';
    var html = '<div class="poi-inner" style="' + style + '"></div>';
    return L.divIcon({ className: 'poi', html: html, iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -16] });
  }

  function escapeAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function popupFor(m) {
    var d = m.data;
    var cat = catById[d.category];
    var isSeen = !!collected[d.id];
    var desc = markerDesc(m);
    var box = el('div', 'popup');
    box.appendChild(el('div', 'popup-title', displayName(m)));
    var catRow = el('div', 'popup-cat');
    var catBadge = el('span', 'cat-dot popup-cat-dot');
    setCatBadge(catBadge, cat || { id: d.category, color: '#888' });
    catRow.appendChild(catBadge);
    catRow.appendChild(el('span', '', cat ? catName(cat) : d.category));
    box.appendChild(catRow);
    if (isSeen) box.appendChild(el('div', 'popup-seen', t('popupSeen')));
    if (desc) box.appendChild(el('p', 'popup-desc', desc));
    box.appendChild(el('div', 'popup-xy', 'X ' + fmt(d.x) + '   Y ' + fmt(d.y) + (typeof d.z === 'number' ? '   Z ' + fmt(d.z) : '')));
    var pinBtn = el('button', 'btn btn-accent popup-btn', t('popupPin'));
    pinBtn.type = 'button';
    pinBtn.setAttribute('tabindex', '0');
    pinBtn.onclick = function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      createGameMarker(d.x, d.y, typeof d.z === 'number' ? d.z : null, markerBaseName(m), d.id, markerBlipDesc(m));
    };
    box.appendChild(pinBtn);
    var seenBtn = el('button', 'btn popup-btn-sec', isSeen ? t('unmarkSeen') : t('popupMarkSeen'));
    seenBtn.type = 'button';
    seenBtn.setAttribute('tabindex', '0');
    seenBtn.onclick = function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      setMarkerCollected(m, !collected[d.id], false);
      if (map) map.closePopup();
    };
    box.appendChild(seenBtn);
    return box;
  }

  function buildMarkers(data) {
    var i;
    categories = [];
    catById = {};
    markers = [];
    markerById = {};
    markersByCat = {};
    var cats = (data && data.categories) || [];
    for (i = 0; i < cats.length; i++) {
      var cid = String(cats[i].id);
      var fb = CAT_EN[cid];
      var c = {
        id: cid,
        name: cats[i].name || cid,
        shortName: cats[i].short || cats[i].name || cid,
        group: cats[i].group || 'Outros',
        nameEn: cats[i].name_en || (fb ? fb[0] : (cats[i].name || cid)),
        shortEn: cats[i].short_en || (fb ? fb[1] : (cats[i].short || cats[i].name || cid)),
        groupEn: cats[i].group_en || (fb ? fb[2] : (GROUP_PT_TO_EN[cats[i].group || 'Outros'] || cats[i].group || 'Other')),
        icon: cats[i].icon,
        color: cats[i].color || '#888',
        hidden: !!cats[i].hidden,
        count: 0
      };
      categories.push(c);
      catById[c.id] = c;
      markersByCat[c.id] = [];
    }
    var list = (data && data.markers) || [];
    for (i = 0; i < list.length; i++) {
      var d = list[i];
      if (!d || typeof d.x !== 'number' || typeof d.y !== 'number') continue;
      if (!catById[d.category]) {
        var nc = { id: String(d.category || 'outros'), name: String(d.category || 'Outros'), shortName: String(d.category || 'Outros'), group: 'Outros', nameEn: String(d.category || 'Other'), shortEn: String(d.category || 'Other'), groupEn: 'Other', color: '#888', count: 0 };
        d.category = nc.id;
        categories.push(nc);
        catById[nc.id] = nc;
        markersByCat[nc.id] = [];
      }
      var catObj = catById[d.category];
      catObj.count++;
      var searchExtra = titleZh(catObj,d.name || '') + ' ' + descZh(d) + ' ' + groupLabel(catObj.group) + ' ' + (catObj.nameEn || '') + ' ' + (catObj.shortEn || '');
      var m = {
        data: d,
        leaflet: null,
        norm: normalize((d.name || '') + ' ' + searchExtra + ' ' + (d.description || '') + ' ' + (d.description_en || '')),
        nameNorm: normalize(titleZh(catObj,d.name || '') + ' ' + (d.name || '') + ' ' + (catObj.shortEn || ''))
      };
      markers.push(m);
      markerById[d.id] = m;
      markersByCat[d.category].push(m);
    }
    var mode = (cfg.ui && cfg.ui.markerRenderer) || 'auto';
    useCanvas = mode === 'canvas' || (mode === 'auto' && markers.length > CANVAS_THRESHOLD);
    if (useCanvas) {
      canvasRenderer = new IconCanvas({ padding: 0.3, tolerance: 16 });
      map.on('zoomend', resizeDots);
    }
    for (i = 0; i < markers.length; i++) createLeafletMarker(markers[i]);
  }

  var CANVAS_THRESHOLD = 400;
  var useCanvas = false;
  var canvasRenderer = null;

  function dotRadius() {
    var z = map.getZoom();
    if (z <= maxZoom - 7) return 8;
    if (z <= maxZoom - 6) return 9;
    if (z <= maxZoom - 5) return 11;
    if (z <= maxZoom - 4) return 12;
    if (z <= maxZoom - 3) return 13;
    if (z <= maxZoom - 2) return 15;
    return 16;
  }

  function resizeDots() {
    var r = dotRadius();
    for (var i = 0; i < markers.length; i++) {
      var lm = markers[i].leaflet;
      if (lm.setRadius && lm.getRadius() !== r) {
        lm.setRadius(r);
      }
    }
  }

  function applyMarkerStyle(m) {
    if (!m || !m.leaflet) return;
    var isSeen = !!collected[m.data.id];
    var cat = catById[m.data.category];
    if (m.leaflet.setStyle) {
      m.leaflet.options.isSeen = isSeen;
      m.leaflet.setStyle({
        catId: m.data.category,
        isSeen: isSeen,
        color: isSeen ? '#22c55e' : '#ffffff',
        fillColor: isSeen ? '#22c55e' : ((cat && cat.color) || '#888'),
        fillOpacity: isSeen ? 0.45 : 1
      });
      if (useCanvas) scheduleCanvasRedraw();
    } else if (m.leaflet.setOpacity) {
      m.leaflet.setOpacity(isSeen ? 0.45 : 1);
    }
  }

  function createLeafletMarker(m) {
    var cat = catById[m.data.category];
    var isSeen = !!collected[m.data.id];
    var lm = useCanvas ?
      L.circleMarker(worldToMap(m.data.x, m.data.y), {
        renderer: canvasRenderer,
        radius: dotRadius(),
        catId: m.data.category,
        isSeen: isSeen,
        color: isSeen ? '#22c55e' : '#ffffff',
        weight: 2,
        fillColor: isSeen ? '#22c55e' : ((cat && cat.color) || '#888'),
        fillOpacity: isSeen ? 0.45 : 1,
        bubblingMouseEvents: false
      }) :
      L.marker(worldToMap(m.data.x, m.data.y), {
        icon: poiIcon(cat),
        keyboard: true,
        title: displayName(m),
        riseOnHover: true,
        opacity: isSeen ? 0.45 : 1
      });
    lm.bindPopup(function () { return popupFor(m); }, { maxWidth: 340, autoPanPadding: [60, 60] });
    lm.on('popupopen', function (e) {
      setTimeout(function () {
        var b = e.popup.getElement && e.popup.getElement().querySelector('.popup-btn');
        if (b) b.focus();
      }, 50);
    });
    m.leaflet = lm;
  }

  function countCollectedInCat(catId) {
    var list = markersByCat[catId] || [];
    var n = 0;
    for (var i = 0; i < list.length; i++) if (collected[list[i].data.id]) n++;
    return n;
  }

  function countCollectedTotal() {
    var n = 0;
    for (var i = 0; i < markers.length; i++) if (collected[markers[i].data.id]) n++;
    return n;
  }

  function setMarkerCollected(m, isSeen, silent) {
    if (!m || !m.data) return;
    var id = m.data.id;
    if (isSeen) collected[id] = true;
    else delete collected[id];
    applyMarkerStyle(m);
    applyFilters();
    saveCollectedToServer();
    if (activeCatId) {
      updateDetailSub();
      renderCategoryItems();
      updateStepperUi();
      updateBatchButton();
    } else {
      renderCategories();
      updateFilterBatchButton();
    }
    if (!$('view-search').hidden) renderResults();
    if (!silent) {
      toast('ok', t(isSeen ? 'toastCollected' : 'toastUnmarked', { name: markerBaseName(m) }));
    }
  }

  function findMarkerForEvent(ev) {
    if (!ev) return null;
    if (ev.blip && blipToMarkerId[String(ev.blip)] && markerById[blipToMarkerId[String(ev.blip)]]) {
      return markerById[blipToMarkerId[String(ev.blip)]];
    }
    var best = null, bestD2 = 25.0;
    for (var i = 0; i < markers.length; i++) {
      var d = markers[i].data;
      var dx = d.x - ev.x, dy = d.y - ev.y;
      var d2 = dx * dx + dy * dy;
      if (d2 < bestD2) { bestD2 = d2; best = markers[i]; }
    }
    if (best) return best;
    if (ev.name) {
      for (var j = 0; j < markers.length; j++) {
        if (markers[j].data.name === ev.name || markerBaseName(markers[j]) === ev.name) return markers[j];
      }
    }
    return null;
  }

  function getFilteredPendingMarkers() {
    var out = [];
    for (var i = 0; i < markers.length; i++) {
      var m = markers[i];
      if (!hidden[m.data.category] && !collected[m.data.id]) out.push(m);
    }
    return out;
  }

  function updateSummary() {
    var visibleCount = 0;
    for (var i = 0; i < markers.length; i++) {
      var m = markers[i];
      if (!hidden[m.data.category] && !(state.hideCollected && collected[m.data.id])) visibleCount++;
    }
    var seenTotal = countCollectedTotal();
    var sum = $('map-summary');
    if (sum) {
      sum.textContent = t('summaryMap', { vis: fmtInt(visibleCount), total: fmtInt(markers.length) }) + (seenTotal ? (' · ' + fmtInt(seenTotal) + ' \u2713') : '');
    }
    updateFilterBatchButton();
  }

  function applyFilters() {
    for (var i = 0; i < markers.length; i++) {
      var m = markers[i];
      var visible = !hidden[m.data.category] && !(state.hideCollected && collected[m.data.id]);
      var on = map.hasLayer(m.leaflet);
      if (visible && !on) m.leaflet.addTo(map);
      else if (!visible && on) map.removeLayer(m.leaflet);
    }
    saveStore();
    updateSummary();
  }

  // ------------------------------------------------------------ panel views
  function syncViewVisibility() {
    var q = normalize($('search').value).replace(/^\s+|\s+$/g, '');
    $('btn-search-clear').hidden = !q;
    if (q) {
      $('view-search').hidden = false;
      $('view-cats').hidden = true;
      $('view-cat-detail').hidden = true;
      renderResults();
    } else if (activeCatId && catById[activeCatId]) {
      $('view-search').hidden = true;
      $('view-cats').hidden = true;
      $('view-cat-detail').hidden = false;
    } else {
      $('view-search').hidden = true;
      $('view-cats').hidden = false;
      $('view-cat-detail').hidden = true;
    }
  }

  function renderGroupTabs() {
    var box = $('group-tabs');
    if (!box) return;
    box.innerHTML = '';
    var seen = {};
    var groups = ['Todos'];
    for (var i = 0; i < categories.length; i++) {
      var g = categories[i].group || 'Outros';
      if (!seen[g]) { seen[g] = true; groups.push(g); }
    }
    if (groups.length <= 2) { box.style.display = 'none'; return; }
    box.style.display = 'flex';
    for (var j = 0; j < groups.length; j++) {
      (function (grp) {
        var b = el('button', 'group-tab' + (activeGroup === grp ? ' active' : ''), groupLabel(grp));
        b.type = 'button';
        b.setAttribute('tabindex', '0');
        b.onclick = function () {
          activeGroup = grp;
          renderGroupTabs();
          renderCategories();
        };
        box.appendChild(b);
      })(groups[j]);
    }
  }

  function renderCategories() {
    var ul = $('categories');
    ul.innerHTML = '';
    for (var i = 0; i < categories.length; i++) {
      var c = categories[i];
      if (activeGroup !== 'Todos' && c.group !== activeGroup) continue;
      (function (cat) {
        var isHidden = !!hidden[cat.id];
        var seenInCat = countCollectedInCat(cat.id);
        var li = el('li', 'cat-row' + (isHidden ? ' is-hidden' : ''));

        var checkWrap = el('label', 'cat-check-wrap');
        checkWrap.title = isHidden ? t('showOnMap') : t('hideFromMap');
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'cat-check';
        cb.checked = !isHidden;
        cb.setAttribute('tabindex', '0');
        cb.onchange = function () {
          hidden[cat.id] = !cb.checked;
          li.className = 'cat-row' + (hidden[cat.id] ? ' is-hidden' : '');
          applyFilters();
        };
        checkWrap.appendChild(cb);

        var openBtn = el('button', 'cat-open');
        openBtn.type = 'button';
        openBtn.setAttribute('tabindex', '0');
        openBtn.title = t('exploreCat', { name: catName(cat) });
        var dot = el('span', 'cat-dot');
        setCatBadge(dot, cat);
        openBtn.appendChild(dot);
        openBtn.appendChild(el('span', 'cat-name', catName(cat)));
        if (seenInCat > 0) openBtn.appendChild(el('span', 'cat-seen', seenInCat + ' \u2713'));
        openBtn.appendChild(el('span', 'cat-count', fmtInt(cat.count)));
        openBtn.appendChild(el('span', 'cat-arrow', '\u203A'));
        openBtn.onclick = function () { openCategoryExplorer(cat.id); };

        li.appendChild(checkWrap);
        li.appendChild(openBtn);
        ul.appendChild(li);
      })(c);
    }
  }

  function setAll(visible) {
    for (var i = 0; i < categories.length; i++) hidden[categories[i].id] = !visible;
    renderCategories();
    applyFilters();
  }

  function updateFilterBatchButton() {
    var btn = $('btn-pin-filtered');
    var hint = $('filter-batch-hint');
    if (!btn || !hint) return;
    if (batchRunning && batchMode === 'filter') return;
    var pending = getFilteredPendingMarkers();
    var slotsLeft = Math.max(0, MAX_GAME_MARKERS - countGameMarkers());
    if (!pending.length) {
      btn.textContent = t('filterBatchZero');
      btn.disabled = true;
      hint.textContent = t('filterBatchZeroHint');
    } else if (pending.length <= slotsLeft) {
      btn.textContent = t('filterBatchAll', { n: pending.length });
      btn.disabled = false;
      hint.textContent = t('filterBatchAllHint');
    } else {
      var n = slotsLeft || MAX_GAME_MARKERS;
      btn.textContent = t('filterBatchNearest', { n: n, total: fmtInt(pending.length) });
      btn.disabled = false;
      hint.textContent = t('filterBatchNearestHint', { max: MAX_GAME_MARKERS });
    }
  }

  // ------------------------------------------------------------ category explorer (zoom 1-by-1 + batch pin)
  function isolateCategory(catId, solo) {
    activeCatSolo = !!solo;
    if (activeCatSolo) {
      for (var i = 0; i < categories.length; i++) {
        hidden[categories[i].id] = (categories[i].id !== catId);
      }
    } else {
      for (var j = 0; j < categories.length; j++) {
        hidden[categories[j].id] = false;
      }
    }
    applyFilters();
    updateSoloButton();
  }

  function updateSoloButton() {
    var b = $('btn-cat-solo');
    if (!b) return;
    if (activeCatSolo) {
      b.textContent = t('soloThis');
      b.className = 'btn btn-sm btn-ghost is-active';
    } else {
      b.textContent = t('soloAll');
      b.className = 'btn btn-sm btn-ghost';
    }
  }

  function updateDetailSub() {
    var cat = catById[activeCatId];
    if (!cat) return;
    var seen = countCollectedInCat(cat.id);
    $('detail-sub').textContent = t('detailSub', { count: fmtInt(cat.count), seen: seen, group: catGroupLabel(cat) });
  }

  function updateHudStep() {
    var hudStep = $('hud-step');
    if (hudStep) hudStep.hidden = !(activeCatId && catById[activeCatId]);
  }

  function updateMobileViewer() {
    var bar = $('mobile-viewer');
    if (!bar) return;
    var cat = activeCatId && catById[activeCatId];
    var show = !!(isDrawer() && cat && !panelOpen());
    bar.hidden = !show;
    if (!show) return;

    var list = markersByCat[activeCatId] || [];
    var total = list.length;
    setCatBadge($('mv-dot'), cat);
    $('mv-cat').textContent = catName(cat);
    $('mv-prev').disabled = total === 0;
    $('mv-next').disabled = total === 0;

    if (activeCatIdx >= 0 && activeCatIdx < total) {
      var m = list[activeCatIdx];
      var isSeen = !!collected[m.data.id];
      $('mv-counter').textContent = (activeCatIdx + 1) + ' / ' + total;
      $('mv-name').textContent = displayName(m);
      $('mv-pin').disabled = false;
      $('mv-seen').disabled = false;
      $('mv-seen').textContent = isSeen ? t('mvSeen') : t('mvMark');
      $('mv-seen').className = 'btn btn-sm' + (isSeen ? ' is-seen' : '');
    } else {
      $('mv-counter').textContent = '0 / ' + total;
      $('mv-name').textContent = total ? t('mvTapNext') : t('noPointsCat');
      $('mv-pin').disabled = true;
      $('mv-seen').disabled = true;
      $('mv-seen').textContent = t('mvSeen');
      $('mv-seen').className = 'btn btn-sm';
    }
  }

  function openCategoryExplorer(catId) {
    var cat = catById[catId];
    if (!cat) return;
    activeCatId = catId;
    activeCatIdx = -1;
    activeCatLimit = 60;
    isolateCategory(catId, true);

    setCatBadge($('detail-dot'), cat);
    $('detail-name').textContent = catName(cat);
    updateDetailSub();

    renderCategoryItems();
    updateStepperUi();
    updateBatchButton();
    syncViewVisibility();
    updateHudStep();
    updateMobileViewer();
    $('panel-body').scrollTop = 0;
  }

  function closeCategoryExplorer() {
    if (batchRunning) batchCancel = true;
    activeCatId = null;
    activeCatIdx = -1;
    renderCategories();
    updateFilterBatchButton();
    syncViewVisibility();
    updateHudStep();
    updateMobileViewer();
  }

  function stepCategory(delta) {
    if (!activeCatId) return false;
    var list = markersByCat[activeCatId] || [];
    if (!list.length) return false;
    var nextIdx = activeCatIdx < 0 ? (delta > 0 ? 0 : list.length - 1) : (activeCatIdx + delta);
    selectCategoryItem(nextIdx, true, !isDrawer());
    return true;
  }

  function enterViewerMode() {
    if (!activeCatId) { openPanel(false); return; }
    var list = markersByCat[activeCatId] || [];
    if (activeCatIdx < 0 && list.length > 0) {
      selectCategoryItem(0, true, false);
    } else {
      openPanel(false);
      if (activeCatIdx >= 0 && activeCatIdx < list.length) {
        focusMarker(list[activeCatIdx], false);
      }
    }
  }

  function updateStepperUi() {
    var list = markersByCat[activeCatId] || [];
    var total = list.length;
    var counter = $('step-counter');
    var nameEl = $('step-item-name');
    var descEl = $('step-item-desc');
    var badgeEl = $('step-badge');
    var btnPin = $('btn-step-pin');
    var btnSeen = $('btn-step-seen');

    if (activeCatIdx >= 0 && activeCatIdx < total) {
      var m = list[activeCatIdx];
      var isSeen = !!collected[m.data.id];
      counter.textContent = (activeCatIdx + 1) + ' / ' + total;
      nameEl.textContent = displayName(m);
      descEl.textContent = markerDesc(m) || ('X ' + fmt(m.data.x) + ' · Y ' + fmt(m.data.y));
      if (badgeEl) badgeEl.hidden = !isSeen;
      btnPin.disabled = false;
      btnSeen.disabled = false;
      btnSeen.textContent = isSeen ? t('unmarkSeen') : t('collectedBadge');
    } else {
      counter.textContent = '0 / ' + total;
      nameEl.textContent = total ? t('stepPrompt') : t('noPointsCat');
      descEl.textContent = '';
      if (badgeEl) badgeEl.hidden = true;
      btnPin.disabled = true;
      btnSeen.disabled = true;
      btnSeen.textContent = t('collectedBadge');
    }
    $('btn-prev').disabled = total === 0;
    $('btn-next').disabled = total === 0;
    updateMobileViewer();
  }

  function selectCategoryItem(idx, shouldZoom, keepPanelOpen) {
    var list = markersByCat[activeCatId] || [];
    if (!list.length) return;
    if (idx < 0) idx = list.length - 1;
    if (idx >= list.length) idx = 0;
    activeCatIdx = idx;

    if (activeCatIdx >= activeCatLimit) {
      activeCatLimit = activeCatIdx + 40;
      renderCategoryItems();
    } else {
      highlightActiveCatRow();
    }
    updateStepperUi();
    updateBatchButton();

    if (shouldZoom) {
      var keep = (keepPanelOpen === undefined) ? !isDrawer() : !!keepPanelOpen;
      focusMarker(list[activeCatIdx], keep);
    }
  }

  function highlightActiveCatRow() {
    var rows = $('cat-items').children;
    for (var i = 0; i < rows.length; i++) {
      var rIdx = parseInt(rows[i].getAttribute('data-idx'), 10);
      var m = (markersByCat[activeCatId] || [])[rIdx];
      var isSeen = m && collected[m.data.id];
      rows[i].className = 'item-row' + (rIdx === activeCatIdx ? ' is-active' : '') + (isSeen ? ' is-seen' : '');
    }
  }

  function buildItemRow(m, idxInCat, showCategoryMeta) {
    var isSeen = !!collected[m.data.id];
    var cls = 'item-row' + (idxInCat !== null && idxInCat === activeCatIdx ? ' is-active' : '') + (isSeen ? ' is-seen' : '');
    var li = el('li', cls);
    if (idxInCat !== null) li.setAttribute('data-idx', String(idxInCat));

    var main = el('button', 'item-main');
    main.type = 'button';
    main.setAttribute('tabindex', '0');
    main.appendChild(el('span', 'item-title', displayName(m)));
    var metaText = '';
    if (showCategoryMeta) {
      var cat = catById[m.data.category];
      metaText = (cat ? catName(cat) : m.data.category) + (hidden[m.data.category] ? t('hiddenTag') : '');
    } else {
      metaText = markerDesc(m) || ('X ' + fmt(m.data.x) + ' · Y ' + fmt(m.data.y));
    }
    main.appendChild(el('span', 'item-meta', metaText));
    main.onclick = function () {
      if (idxInCat !== null) selectCategoryItem(idxInCat, true);
      else focusMarker(m, false);
    };

    var pinBtn = el('button', 'item-act item-act-pin', '\uD83D\uDCCC');
    pinBtn.type = 'button';
    pinBtn.title = t('pinTooltip');
    pinBtn.setAttribute('tabindex', '0');
    pinBtn.onclick = function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      createGameMarker(m.data.x, m.data.y, typeof m.data.z === 'number' ? m.data.z : null, markerBaseName(m), m.data.id, markerBlipDesc(m));
    };

    var seenBtn = el('button', 'item-act item-act-seen' + (isSeen ? ' is-seen' : ''), '\u2713');
    seenBtn.type = 'button';
    seenBtn.title = isSeen ? t('unmarkTooltip') : t('markTooltip');
    seenBtn.setAttribute('tabindex', '0');
    seenBtn.onclick = function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      setMarkerCollected(m, !collected[m.data.id], false);
    };

    li.appendChild(main);
    li.appendChild(pinBtn);
    li.appendChild(seenBtn);
    return li;
  }

  function renderCategoryItems() {
    var ul = $('cat-items');
    ul.innerHTML = '';
    var list = markersByCat[activeCatId] || [];
    var shown = 0;
    var lastIdx = 0;
    for (var i = 0; i < list.length && shown < activeCatLimit; i++) {
      lastIdx = i + 1;
      if (state.hideCollected && collected[list[i].data.id]) continue;
      ul.appendChild(buildItemRow(list[i], i, false));
      shown++;
    }
    var remaining = 0;
    for (var j = lastIdx; j < list.length; j++) {
      if (!(state.hideCollected && collected[list[j].data.id])) remaining++;
    }
    var moreBtn = $('btn-cat-more');
    if (remaining > 0) {
      moreBtn.hidden = false;
      moreBtn.textContent = t('showMore', { n: remaining });
    } else {
      moreBtn.hidden = true;
    }
  }

  function updateBatchButton() {
    var btn = $('btn-pin-all-cat');
    var hint = $('batch-hint');
    if (!btn || !hint) return;
    if (batchRunning && batchMode === 'cat') return;
    var list = markersByCat[activeCatId] || [];
    var pending = [];
    for (var i = 0; i < list.length; i++) if (!collected[list[i].data.id]) pending.push(list[i]);
    var slotsLeft = Math.max(0, MAX_GAME_MARKERS - countGameMarkers());

    if (!pending.length) {
      btn.textContent = t('catBatchDone');
      btn.disabled = true;
      hint.textContent = t('catBatchDoneHint');
    } else if (pending.length <= (slotsLeft || MAX_GAME_MARKERS)) {
      btn.textContent = t('catBatchAll', { n: pending.length });
      btn.disabled = false;
      hint.textContent = t('catBatchAllHint');
    } else {
      var toPin = slotsLeft || MAX_GAME_MARKERS;
      btn.textContent = t('catBatchNext', { n: toPin, max: MAX_GAME_MARKERS });
      btn.disabled = false;
      hint.textContent = t('catBatchNextHint', { max: MAX_GAME_MARKERS });
    }
  }

  function runBatchPin(queue, btnEl, mode, onDone) {
    if (batchRunning) {
      batchCancel = true;
      return;
    }
    if (!state.gameRunning || !state.bridgeReady) {
      toast('err', errorText(state.gameRunning ? 'BRIDGE_NOT_READY' : 'GAME_NOT_RUNNING'));
      return;
    }
    if (!queue.length) {
      toast('info', t('batchNone'));
      return;
    }
    var slotsLeft = MAX_GAME_MARKERS - countGameMarkers();
    if (slotsLeft <= 0) {
      toast('err', t('batchLimit', { max: MAX_GAME_MARKERS }));
      return;
    }

    // If queue exceeds available slots and we know player position, prioritize nearest!
    if (queue.length > slotsLeft && state.player) {
      var px = state.player.x, py = state.player.y;
      queue = queue.slice().sort(function (a, b) {
        var da = (a.data.x - px) * (a.data.x - px) + (a.data.y - py) * (a.data.y - py);
        var db = (b.data.x - px) * (b.data.x - px) + (b.data.y - py) * (b.data.y - py);
        return da - db;
      });
    }
    queue = queue.slice(0, slotsLeft);

    var total = queue.length;
    var idx = 0;
    var okCount = 0;

    batchRunning = true;
    batchCancel = false;
    batchMode = mode;

    function finish(errMsg) {
      batchRunning = false;
      batchCancel = false;
      batchMode = null;
      pollGameMarkers();
      if (onDone) onDone();
      if (errMsg) toast('err', t('batchStopped', { n: okCount, err: errMsg }));
      else toast('ok', t('batchDone', { n: okCount }));
    }

    function step() {
      if (batchCancel || idx >= total) { finish(null); return; }
      var m = queue[idx];
      btnEl.textContent = t('batchProgress', { i: idx + 1, total: total });
      var payload = {
        x: m.data.x,
        y: m.data.y,
        name: markerBaseName(m),
        autoRemove: state.autoRemoveNear ? AUTO_REMOVE_DIST : 0
      };
      var bdesc = markerBlipDesc(m);
      if (bdesc) payload.desc = bdesc;
      if (typeof m.data.z === 'number' && isFinite(m.data.z)) payload.z = m.data.z;
      request('POST', '/api/marker/create', payload, function (err, res) {
        if (!err && res && res.ok) {
          if (res.blip && m.data.id) blipToMarkerId[String(res.blip)] = m.data.id;
          okCount++;
          idx++;
          setTimeout(step, 40);
        } else {
          finish(errorText(err || (res && res.error)));
        }
      });
    }
    step();
  }

  function pinCategoryBatch() {
    var list = markersByCat[activeCatId] || [];
    var start = activeCatIdx >= 0 ? activeCatIdx : 0;
    var ordered = list.slice(start).concat(list.slice(0, start));
    var pending = [];
    for (var i = 0; i < ordered.length; i++) {
      if (!collected[ordered[i].data.id]) pending.push(ordered[i]);
    }
    runBatchPin(pending, $('btn-pin-all-cat'), 'cat', updateBatchButton);
  }

  function pinFilteredBatch() {
    var pending = getFilteredPendingMarkers();
    runBatchPin(pending, $('btn-pin-filtered'), 'filter', updateFilterBatchButton);
  }

  // ------------------------------------------------------------ search
  var MAX_RESULTS = 80;
  function renderResults() {
    var q = normalize($('search').value).replace(/^\s+|\s+$/g, '');
    var ul = $('results');
    var title = $('results-title');
    ul.innerHTML = '';
    if (!q) return;
    var found = [];
    for (var i = 0; i < markers.length; i++) {
      if (markers[i].norm.indexOf(q) !== -1) found.push(markers[i]);
    }
    found.sort(function (a, b) {
      var an = a.nameNorm.indexOf(q) === -1 ? 1 : 0, bn = b.nameNorm.indexOf(q) === -1 ? 1 : 0;
      if (an !== bn) return an - bn;
      return a.nameNorm < b.nameNorm ? -1 : a.nameNorm > b.nameNorm ? 1 : 0;
    });
    title.textContent = t('resultsTitle', { n: fmtInt(found.length) });
    if (!found.length) {
      ul.appendChild(el('li', 'result-empty', t('resultsEmpty')));
      return;
    }
    for (var j = 0; j < found.length && j < MAX_RESULTS; j++) {
      ul.appendChild(buildItemRow(found[j], null, true));
    }
    if (found.length > MAX_RESULTS) {
      ul.appendChild(el('li', 'result-empty', t('resultsRefine')));
    }
  }

  function focusMarker(m, keepPanelOpen) {
    if (hidden[m.data.category]) {
      hidden[m.data.category] = false;
      renderCategories();
      applyFilters();
    }
    if (!keepPanelOpen) closePanelIfDrawer();
    var targetZoom = Math.min(maxZoom + 1, Math.max(map.getZoom(), maxZoom));
    map.setView(m.leaflet.getLatLng(), targetZoom, { animate: true });
    if (!(isDrawer() && activeCatId && !panelOpen())) {
      m.leaflet.openPopup();
    } else if (map) {
      map.closePopup();
    }
  }

  function isDrawer() { return window.innerWidth <= 900; }
  function panelOpen() { return /\bpanel-open\b/.test(document.body.className); }
  function panelCollapsed() { return /\bpanel-collapsed\b/.test(document.body.className); }
  function setDesktopCollapsed(collapsed) {
    if (collapsed) {
      if (!panelCollapsed()) document.body.className += ' panel-collapsed';
    } else {
      document.body.className = document.body.className.replace(/\s*panel-collapsed/g, '');
    }
    $('btn-menu').setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    setTimeout(function () { if (map) map.invalidateSize(); }, 250);
  }
  function openPanel(open) {
    if (!isDrawer()) {
      setDesktopCollapsed(!open);
      return;
    }
    if (open) {
      if (!panelOpen()) document.body.className += ' panel-open';
    } else {
      document.body.className = document.body.className.replace(/\s*panel-open/g, '');
    }
    $('btn-menu').setAttribute('aria-expanded', open ? 'true' : 'false');
    $('backdrop').hidden = !open;
    updateMobileViewer();
    setTimeout(function () { if (map) map.invalidateSize(); }, 250);
  }
  function togglePanel() {
    if (isDrawer()) openPanel(!panelOpen());
    else setDesktopCollapsed(!panelCollapsed());
  }
  function closePanelIfDrawer() { if (isDrawer() && panelOpen()) openPanel(false); }

  function pinCenter() {
    var w = mapToWorld(map.getCenter());
    createGameMarker(w[0], w[1], null, t('defaultMarker'), null);
  }

  function pinCurrentOrCenter() {
    if (activeCatId && activeCatIdx >= 0) {
      var list = markersByCat[activeCatId] || [];
      var m = list[activeCatIdx];
      if (m && m.leaflet && map) {
        var cPt = map.latLngToContainerPoint(map.getCenter());
        var mPt = map.latLngToContainerPoint(m.leaflet.getLatLng());
        var dx = cPt.x - mPt.x, dy = cPt.y - mPt.y;
        if (dx * dx + dy * dy <= 900) {
          createGameMarker(m.data.x, m.data.y, typeof m.data.z === 'number' ? m.data.z : null, markerBaseName(m), m.data.id, markerBlipDesc(m));
          return;
        }
      }
    }
    pinCenter();
  }

  // ------------------------------------------------------------ persistent game markers
  function updateClearMarkersBtn() {
    var btn = $('btn-clear-markers');
    var count = countGameMarkers();
    if (btn) btn.textContent = t('fixedCount', { n: count });
    var hudClear = $('hud-clear-near');
    if (hudClear) hudClear.hidden = (count <= 0);
    if (activeCatId) updateBatchButton();
    updateFilterBatchButton();
  }

  function gameMarkerPopup(gm) {
    var box = el('div', 'popup');
    box.appendChild(el('div', 'popup-title', gm.name || t('defaultMarker')));
    box.appendChild(el('div', 'popup-cat', gm.autoRemove > 0 ? t('popupAutoRemove', { n: Math.round(gm.autoRemove) }) : t('popupFixed')));
    box.appendChild(el('div', 'popup-xy', 'X ' + fmt(gm.x) + '   Y ' + fmt(gm.y)));
    var rm = el('button', 'btn popup-btn-sec popup-btn-danger', t('popupRemove'));
    rm.type = 'button';
    rm.setAttribute('tabindex', '0');
    rm.onclick = function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      removeGameMarker(gm.blip);
    };
    box.appendChild(rm);
    return box;
  }

  function processCollectedEvents(events) {
    if (!markers.length) return;
    if (!events || !events.length) { collectedSyncedOnce = true; return; }
    var sorted = events.slice().sort(function (a, b) { return (a.seq || 0) - (b.seq || 0); });
    var silent = !collectedSyncedOnce;
    for (var i = 0; i < sorted.length; i++) {
      var ev = sorted[i];
      if (!ev || !ev.seq || ev.seq <= lastCollectedSeq) continue;
      lastCollectedSeq = ev.seq;
      var m = findMarkerForEvent(ev);
      if (m && !collected[m.data.id]) {
        setMarkerCollected(m, true, silent);
      } else if (!m && !silent && ev.name) {
        toast('ok', t('toastCollected', { name: ev.name }));
      }
    }
    collectedSyncedOnce = true;
  }

  function syncGameMarkers(list) {
    var seen = {};
    var i, k;
    list = list || [];
    for (i = 0; i < list.length; i++) {
      var gm = list[i];
      var key = String(gm.blip);
      seen[key] = true;
      if (!gameMarkers[key]) {
        var ll = worldToMap(gm.x, gm.y);
        var lm = L.marker(ll, {
          icon: L.divIcon({
            className: 'pin-icon',
            html: '<svg viewBox="0 0 42 42" width="42" height="42"><path d="M21 40 C21 40 7 24 7 15 A14 14 0 0 1 35 15 C35 24 21 40 21 40 Z" fill="#f09b24" stroke="#fff" stroke-width="3"/><circle cx="21" cy="15" r="5" fill="#fff"/></svg>',
            iconSize: [42, 42],
            iconAnchor: [21, 40],
            popupAnchor: [0, -34]
          }),
          keyboard: true,
          title: gm.name || t('defaultMarker'),
          zIndexOffset: 900
        }).addTo(map);
        (function (item) {
          lm.bindPopup(function () { return gameMarkerPopup(item); }, { maxWidth: 320, autoPanPadding: [60, 60] });
        })(gm);
        gameMarkers[key] = { data: gm, leaflet: lm };
      } else {
        gameMarkers[key].data = gm;
      }
    }
    for (k in gameMarkers) {
      if (gameMarkers.hasOwnProperty(k) && !seen[k]) {
        map.removeLayer(gameMarkers[k].leaflet);
        delete gameMarkers[k];
      }
    }
    updateClearMarkersBtn();
  }

  function pollGameMarkers(force) {
    if (!state.gameRunning || !state.bridgeReady) {
      syncGameMarkers([]);
      return;
    }
    if (markersBusy && !force) return;
    markersBusy = true;
    request('GET', '/api/markers', null, function (err, res) {
      markersBusy = false;
      if (!err && res && res.ok) {
        if (res.markers) syncGameMarkers(res.markers);
        if (res.collected) processCollectedEvents(res.collected);
      }
    });
  }

  var creatingMarker = false;
  function createGameMarker(x, y, z, label, markerId, desc) {
    if (creatingMarker) return;
    if (typeof x !== 'number' || typeof y !== 'number' || !isFinite(x) || !isFinite(y)) {
      toast('err', errorText('INVALID_COORDS'));
      return;
    }
    creatingMarker = true;
    var payload = {
      x: x,
      y: y,
      name: label || t('defaultMarker'),
      autoRemove: state.autoRemoveNear ? AUTO_REMOVE_DIST : 0
    };
    if (desc) payload.desc = desc;
    if (typeof z === 'number' && isFinite(z)) payload.z = z;
    request('POST', '/api/marker/create', payload, function (err, res) {
      creatingMarker = false;
      if (err) { toast('err', errorText(err)); return; }
      if (!res || !res.ok) { toast('err', errorText(res && res.error)); return; }
      if (res.blip && markerId) blipToMarkerId[String(res.blip)] = markerId;
      toast('ok', t('toastPinned', { name: payload.name }));
      pollGameMarkers();
    });
  }

  function removeGameMarker(blip) {
    request('DELETE', '/api/marker?blip=' + encodeURIComponent(String(blip)), null, function (err, res) {
      if (err) { toast('err', errorText(err)); return; }
      if (!res || !res.ok) { toast('err', errorText(res && res.error)); return; }
      var key = String(blip);
      if (gameMarkers[key]) {
        map.removeLayer(gameMarkers[key].leaflet);
        delete gameMarkers[key];
        updateClearMarkersBtn();
      }
      toast('ok', t('toastRemoved'));
    });
  }

  function clearAllGameMarkers() {
    request('DELETE', '/api/markers', null, function (err, res) {
      if (err) { toast('err', errorText(err)); return; }
      if (!res || !res.ok) { toast('err', errorText(res && res.error)); return; }
      syncGameMarkers([]);
      toast('ok', t('toastCleared', { n: res.removed || 0 }));
    });
  }

  // ------------------------------------------------------------ status & player
  var lastStatus = null;
  function setPill(id, kind, text) {
    var p = $(id);
    p.className = 'pill pill-' + kind;
    p.textContent = text;
  }

  function renderStatusPills() {
    if (!lastStatus) {
      setPill('st-game', 'bad', t('ps5Offline'));
      setPill('st-bridge', 'wait', t('bridgeDash'));
      return;
    }
    var s = lastStatus;
    setPill('st-game', s.gameRunning ? 'ok' : 'bad', s.gameRunning ? t('gameOpen') : t('gameClosed'));
    if (!s.gameRunning) setPill('st-bridge', 'wait', t('bridgeWait'));
    else if (s.bridgeReady) setPill('st-bridge', 'ok', t('bridgeReady') + (s.mock ? ' (mock)' : ''));
    else setPill('st-bridge', 'warn', t('bridgeLoading'));
    $('st-bridge').title = s.detail || '';
  }

  function pollStatus() {
    request('GET', '/api/status', null, function (err, s) {
      if (err || !s || !s.ok) {
        state.gameRunning = state.bridgeReady = false;
        lastStatus = null;
        renderStatusPills();
      } else {
        state.gameRunning = !!s.gameRunning;
        state.bridgeReady = !!s.bridgeReady;
        lastStatus = s;
        if (s.version && $('ver')) $('ver').textContent = 'v' + s.version;
        state.caps = s.capabilities || {};
        renderStatusPills();
        pollGameMarkers();
      }
      setTimeout(pollStatus, (cfg.ui && cfg.ui.statusPollMs) || 3000);
    });
  }

  function updatePlayer(p) {
    var ll = worldToMap(p.x, p.y);
    var angle = headingToScreen(p.heading || 0);
    if (!playerMarker) {
      playerMarker = L.marker(ll, {
        icon: L.divIcon({
          className: 'player-icon',
          html: '<svg class="player-arrow" viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="20" fill="rgba(40,140,255,.25)"/><path d="M24 6 L36 38 L24 31 L12 38 Z" fill="#2f8cff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>',
          iconSize: [48, 48],
          iconAnchor: [24, 24]
        }),
        keyboard: false,
        interactive: false,
        zIndexOffset: 2000
      }).addTo(map);
    } else {
      playerMarker.setLatLng(ll);
    }
    var svg = playerMarker.getElement && playerMarker.getElement() && playerMarker.getElement().querySelector('.player-arrow');
    if (svg) {
      var rot = 'rotate(' + angle.toFixed(1) + 'deg)';
      svg.style.webkitTransform = rot;
      svg.style.transform = rot;
    }
  }

  var centeredOnPlayer = false;

  var lastSyncNow = 0;
  function syncNow() {
    var now = Date.now();
    if (now - lastSyncNow < 250) return;
    lastSyncNow = now;
    playerBusy = false;
    markersBusy = false;
    if (!map) return;
    request('GET', '/api/status', null, function (err, s) {
      if (err || !s || !s.ok) {
        state.gameRunning = state.bridgeReady = false;
        lastStatus = null;
        renderStatusPills();
        syncGameMarkers([]);
        return;
      }
      state.gameRunning = !!s.gameRunning;
      state.bridgeReady = !!s.bridgeReady;
      lastStatus = s;
      if (s.version && $('ver')) $('ver').textContent = 'v' + s.version;
      state.caps = s.capabilities || {};
      renderStatusPills();
      pollGameMarkers(true);
    });
    loadCollectedFromServer();
  }

  function pollPlayer() {
    var delay = (cfg.ui && cfg.ui.playerPollMs) || 1000;
    if (state.gameRunning && state.bridgeReady) {
      pollGameMarkers(false);
    }
    if (playerBusy || !state.gameRunning || !state.bridgeReady || state.caps.player === false) {
      if (!state.gameRunning && playerMarker) {
        map.removeLayer(playerMarker);
        playerMarker = null;
        state.player = null;
        centeredOnPlayer = false;
      }
      setTimeout(pollPlayer, delay);
      return;
    }
    playerBusy = true;
    request('GET', '/api/player', null, function (err, p) {
      playerBusy = false;
      if (!err && p && p.ok) {
        state.player = p;
        updatePlayer(p);
        if (!centeredOnPlayer) {
          centeredOnPlayer = true;
          map.setView(worldToMap(p.x, p.y), Math.max(map.getZoom(), maxZoom - 1), { animate: false });
        }
      }
      setTimeout(pollPlayer, delay);
    });
  }

  function centerOnMe() {
    if (!state.player) {
      toast('info', state.gameRunning ? t('playerUnavailable') : errorText('GAME_NOT_RUNNING'));
      return;
    }
    closePanelIfDrawer();
    map.setView(worldToMap(state.player.x, state.player.y), Math.max(map.getZoom(), maxZoom - 1));
  }

  // ------------------------------------------------------------ input
  function isTyping(t) {
    if (!t || !t.tagName) return false;
    var tag = t.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
  }

  function inPanel(t) {
    var p = $('panel');
    while (t) { if (t === p) return true; t = t.parentNode; }
    return false;
  }

  function handleBackAction() {
    if (map) map.closePopup();
    if (isDrawer() && panelOpen()) { openPanel(false); return; }
    if (activeCatId) { closeCategoryExplorer(); return; }
  }

  function onKey(e) {
    var t = e.target;
    var key = e.key || '';
    var code = e.keyCode || e.which;
    logKeyOnce(e);
    if (key === 'Escape' || key === 'Esc' || code === 27) {
      handleBackAction();
      return;
    }
    if (isTyping(t) && t.type !== 'checkbox') return;

    if (code === 8) {
      handleBackAction();
      e.preventDefault();
      return;
    }

    var tag = t && t.tagName ? t.tagName.toLowerCase() : '';
    var onControl = tag === 'button' || tag === 'a' || (tag === 'input' && t.type === 'checkbox');
    var kc = e.code || '';

    // GTA VI style shortcuts (PC + PS5 browser)
    if (key === 'F8' || code === 119 || key === '+' || key === '=' || key === 'Add' ||
        code === 107 || code === 187 || kc === 'Equal' || kc === 'NumpadAdd') {
      map.zoomIn(); e.preventDefault(); return;
    }
    if (key === 'F7' || code === 118 || key === '-' || key === '_' || key === 'Subtract' ||
        code === 109 || code === 189 || kc === 'Minus' || kc === 'NumpadSubtract') {
      map.zoomOut(); e.preventDefault(); return;
    }
    if (key === 'F5' || code === 116 || key === '[' || code === 219) {
      if (stepCategory(-1)) e.preventDefault();
      return;
    }
    if (key === 'F6' || code === 117 || key === ']' || code === 221) {
      if (stepCategory(1)) e.preventDefault();
      return;
    }
    if (key === 'm' || key === 'M' || code === 77) {
      centerOnMe(); e.preventDefault(); return;
    }
    if (key === 'f' || key === 'F' || code === 70) {
      togglePanel(); e.preventDefault(); return;
    }

    var arrows = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] };
    var dir = arrows[code];
    if (!dir) {
      if (key === 'ArrowLeft' || key === 'Left' || key === 'a' || key === 'A' || code === 65) dir = arrows[37];
      else if (key === 'ArrowUp' || key === 'Up' || key === 'w' || key === 'W' || code === 87) dir = arrows[38];
      else if (key === 'ArrowRight' || key === 'Right' || key === 'd' || key === 'D' || code === 68) dir = arrows[39];
      else if (key === 'ArrowDown' || key === 'Down' || key === 's' || key === 'S' || code === 83) dir = arrows[40];
    }
    if (dir && !inPanel(t)) {
      panBy(dir[0], dir[1]);
      e.preventDefault();
      return;
    }
    if ((key === 'Enter' || code === 13 || key === ' ' || code === 32) && !onControl && !inPanel(t)) {
      pinCurrentOrCenter();
      e.preventDefault();
    }
  }

  // ------------------------------------------------------------ diagnostics to the payload log
  var clientLogCount = 0;
  function clientLog(msg) {
    if (clientLogCount >= 60) return;
    clientLogCount++;
    request('POST', '/api/clientlog', { msg: String(msg).slice(0, 300) }, function () {});
  }

  var seenKeys = {};
  function logKeyOnce(e) {
    var id = (e.key || '') + '|' + (e.code || '') + '|' + (e.keyCode || e.which || 0);
    if (seenKeys[id]) return;
    seenKeys[id] = true;
    clientLog('tecla: key=' + (e.key || '-') + ' code=' + (e.code || '-') + ' keyCode=' + (e.keyCode || e.which || 0));
  }

  // ------------------------------------------------------------ controller (Gamepad API - GTA VI style)
  var PAD_X = 0, PAD_O = 1, PAD_SQ = 2, PAD_TRI = 3;
  var PAD_L1 = 4, PAD_R1 = 5, PAD_L2 = 6, PAD_R2 = 7;
  var PAD_L3 = 10, PAD_R3 = 11;
  var PAD_UP = 12, PAD_DOWN = 13, PAD_LEFT = 14, PAD_RIGHT = 15;
  var padHeld = {};
  var padSeen = {};
  var padLogged = {};

  function panelIsVisible() {
    return isDrawer() ? panelOpen() : !panelCollapsed();
  }

  function movePanelFocus(delta) {
    var sel = !$('view-search').hidden ? '#results .item-main'
      : (!$('view-cat-detail').hidden ? '#cat-items .item-main' : '#categories .cat-open');
    var items = document.querySelectorAll(sel);
    if (!items || !items.length) return false;
    var cur = document.activeElement;
    var idx = -1;
    for (var i = 0; i < items.length; i++) {
      if (items[i] === cur) { idx = i; break; }
    }
    var next = idx < 0 ? (delta > 0 ? 0 : items.length - 1) : (idx + delta);
    if (next < 0) next = items.length - 1;
    if (next >= items.length) next = 0;
    items[next].focus();
    if (items[next].scrollIntoView) {
      try { items[next].scrollIntoView({ block: 'nearest' }); } catch (e) { items[next].scrollIntoView(false); }
    }
    return true;
  }

  function padPressed(b) {
    if (!b) return false;
    if (typeof b === 'object') return !!b.pressed || (typeof b.value === 'number' && b.value > 0.5);
    return b > 0.5;
  }

  function padRepeatable(idx) {
    return idx === PAD_L2 || idx === PAD_R2 || idx === PAD_L1 || idx === PAD_R1 ||
           idx === PAD_UP || idx === PAD_DOWN || idx === PAD_LEFT || idx === PAD_RIGHT;
  }

  function padAction(idx) {
    if (!map) return;
    if (idx === PAD_R2) map.zoomIn();
    else if (idx === PAD_L2) map.zoomOut();
    else if (idx === PAD_R1) stepCategory(1);
    else if (idx === PAD_L1) stepCategory(-1);
    else if (idx === PAD_X) {
      var act = document.activeElement;
      if (panelIsVisible() && act && inPanel(act) && typeof act.click === 'function') act.click();
      else pinCurrentOrCenter();
    }
    else if (idx === PAD_O) handleBackAction();
    else if (idx === PAD_SQ) togglePanel();
    else if (idx === PAD_L3 || idx === PAD_TRI) centerOnMe();
    else if (idx === PAD_UP) {
      if (!(panelIsVisible() && movePanelFocus(-1))) panBy(0, -1);
    }
    else if (idx === PAD_DOWN) {
      if (!(panelIsVisible() && movePanelFocus(1))) panBy(0, 1);
    }
    else if (idx === PAD_LEFT) {
      if (!stepCategory(-1)) panBy(-1, 0);
    }
    else if (idx === PAD_RIGHT) {
      if (!stepCategory(1)) panBy(1, 0);
    }
  }

  function pollPads() {
    var pads;
    try { pads = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) { pads = null; }
    if (!pads) return;
    var now = Date.now();
    for (var i = 0; i < pads.length; i++) {
      var gp = pads[i];
      if (!gp || !gp.buttons) continue;
      if (!padLogged[gp.index]) {
        padLogged[gp.index] = true;
        clientLog('controle: "' + gp.id + '" mapping=' + (gp.mapping || '-') +
                  ' botoes=' + gp.buttons.length + ' eixos=' + (gp.axes ? gp.axes.length : 0));
      }
      if (map && gp.axes && gp.axes.length >= 2) {
        var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
        if (Math.abs(ax) > 0.22 || Math.abs(ay) > 0.22) {
          map.panBy([ax * 28, ay * 28], { animate: false });
        }
      }
      for (var b = 0; b < gp.buttons.length; b++) {
        var key = gp.index + ':' + b;
        if (padPressed(gp.buttons[b])) {
          if (!padSeen[key]) { padSeen[key] = true; clientLog('controle: botao ' + b + ' apertado'); }
          if (padHeld[key] === undefined) {
            padHeld[key] = padRepeatable(b) ? (now + 380) : Infinity;
            padAction(b);
          } else if (now >= padHeld[key]) {
            padHeld[key] = now + 220;
            padAction(b);
          }
        } else if (padHeld[key] !== undefined) {
          delete padHeld[key];
        }
      }
    }
  }

  function initGamepad() {
    if (!navigator.getGamepads) {
      clientLog('navegador sem Gamepad API: usando R2/L2 (F8/F7) e R1/L1 (F6/F5)');
      return;
    }
    window.addEventListener('gamepadconnected', function (e) {
      var gp = e.gamepad;
      if (gp && !padLogged[gp.index]) {
        padLogged[gp.index] = true;
        clientLog('controle conectado: "' + gp.id + '" mapping=' + (gp.mapping || '-') +
                  ' botoes=' + gp.buttons.length);
      }
    }, false);
    setInterval(pollPads, 50);
  }

  function setLanguage(newLang, persist) {
    lang = newLang === 'zh' ? 'zh' : (newLang === 'en') ? 'en' : 'pt';
    $('lang-zh').className = 'lang-btn' + (lang === 'zh' ? ' active' : '');
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : (lang === 'en') ? 'en' : 'pt-BR';
    if ($('lang-pt')) $('lang-pt').className = 'lang-btn' + (lang === 'pt' ? ' active' : '');
    if ($('lang-en')) $('lang-en').className = 'lang-btn' + (lang === 'en' ? ' active' : '');

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    var phs = document.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < phs.length; j++) {
      phs[j].setAttribute('placeholder', t(phs[j].getAttribute('data-i18n-placeholder')));
    }
    var titles = document.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < titles.length; k++) {
      titles[k].setAttribute('title', t(titles[k].getAttribute('data-i18n-title')));
    }

    if (map) map.closePopup();
    renderStatusPills();
    updateClearMarkersBtn();
    if (markers.length) {
      updateSummary();
      renderGroupTabs();
      renderCategories();
      if (activeCatId && catById[activeCatId]) {
        $('detail-name').textContent = catName(catById[activeCatId]);
        updateDetailSub();
        updateSoloButton();
        updateStepperUi();
        updateBatchButton();
        renderCategoryItems();
      }
      if (!$('view-search').hidden) renderResults();
    }
    if (lang !== 'zh') request('POST', '/api/lang', { lang: lang }, function () {});
    if (persist) saveStore();
  }

  function bindUi() {
    $('lang-zh').onclick = function () { setLanguage('zh', true); };
    $('btn-menu').onclick = togglePanel;
    if ($('lang-pt')) $('lang-pt').onclick = function () { setLanguage('pt', true); };
    if ($('lang-en')) $('lang-en').onclick = function () { setLanguage('en', true); };
    $('backdrop').onclick = function () { openPanel(false); };
    $('btn-all').onclick = function () { setAll(true); };
    $('btn-none').onclick = function () { setAll(false); };
    $('btn-pin-filtered').onclick = pinFilteredBatch;
    $('btn-me').onclick = centerOnMe;
    $('btn-clear-markers').onclick = clearAllGameMarkers;
    $('btn-pin-center').onclick = pinCurrentOrCenter;
    $('chk-auto-remove').onchange = function () {
      state.autoRemoveNear = !!$('chk-auto-remove').checked;
      saveStore();
    };
    $('chk-hide-collected').onchange = function () {
      state.hideCollected = !!$('chk-hide-collected').checked;
      applyFilters();
      if (activeCatId) renderCategoryItems();
    };

    // Category explorer controls
    $('btn-cat-back').onclick = closeCategoryExplorer;
    $('btn-cat-viewmode').onclick = enterViewerMode;
    $('btn-cat-solo').onclick = function () {
      if (activeCatId) isolateCategory(activeCatId, !activeCatSolo);
    };
    $('btn-prev').onclick = function () { stepCategory(-1); };
    $('btn-next').onclick = function () { stepCategory(1); };
    $('btn-step-pin').onclick = function () {
      var list = markersByCat[activeCatId] || [];
      if (activeCatIdx >= 0 && activeCatIdx < list.length) {
        var m = list[activeCatIdx];
        createGameMarker(m.data.x, m.data.y, typeof m.data.z === 'number' ? m.data.z : null, markerBaseName(m), m.data.id, markerBlipDesc(m));
      }
    };
    $('btn-step-seen').onclick = function () {
      var list = markersByCat[activeCatId] || [];
      if (activeCatIdx >= 0 && activeCatIdx < list.length) {
        var m = list[activeCatIdx];
        setMarkerCollected(m, !collected[m.data.id], false);
      }
    };
    $('btn-pin-all-cat').onclick = pinCategoryBatch;
    $('btn-cat-more').onclick = function () {
      activeCatLimit += 80;
      renderCategoryItems();
    };

    // Mobile Viewer Mode bottom bar
    $('mv-prev').onclick = function () { stepCategory(-1); };
    $('mv-next').onclick = function () { stepCategory(1); };
    $('mv-pin').onclick = function () {
      var list = markersByCat[activeCatId] || [];
      if (activeCatIdx >= 0 && activeCatIdx < list.length) {
        var m = list[activeCatIdx];
        createGameMarker(m.data.x, m.data.y, typeof m.data.z === 'number' ? m.data.z : null, markerBaseName(m), m.data.id, markerBlipDesc(m));
      }
    };
    $('mv-seen').onclick = function () {
      var list = markersByCat[activeCatId] || [];
      if (activeCatIdx >= 0 && activeCatIdx < list.length) {
        var m = list[activeCatIdx];
        setMarkerCollected(m, !collected[m.data.id], false);
      }
    };
    $('mv-menu').onclick = function () { openPanel(true); };

    // GTA VI HUD buttons
    $('hud-menu').onclick = togglePanel;
    $('hud-pin').onclick = pinCurrentOrCenter;
    $('hud-me').onclick = centerOnMe;
    if ($('hud-back')) $('hud-back').onclick = handleBackAction;

    // Search
    var searchTimer = 0;
    var search = $('search');
    var onSearch = function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(syncViewVisibility, 140);
    };
    search.oninput = onSearch;
    search.onkeyup = onSearch;
    search.onkeydown = function (e) {
      if (e.key === 'Enter' || e.keyCode === 13) {
        syncViewVisibility();
        var first = document.querySelector('#results .item-main');
        if (first) first.focus();
        e.preventDefault();
      }
    };
    $('btn-search-clear').onclick = function () {
      search.value = '';
      syncViewVisibility();
      search.focus();
    };

    var tools = document.querySelectorAll('.tool-btn');
    for (var i = 0; i < tools.length; i++) {
      var act = tools[i].getAttribute('data-act');
      if (!act) continue;
      tools[i].onclick = (function (a) {
        return function () {
          if (a === 'zoom-in') map.zoomIn();
          else if (a === 'zoom-out') map.zoomOut();
          else if (a === 'me') centerOnMe();
        };
      })(act);
    }
    document.addEventListener('keydown', onKey, false);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) syncNow();
    }, false);
    window.addEventListener('focus', syncNow, false);
    window.addEventListener('pageshow', syncNow, false);
    window.addEventListener('resize', function () {
      $('backdrop').hidden = !(panelOpen() && isDrawer());
      updateMobileViewer();
      if (map) map.invalidateSize();
    }, false);
  }

  // ------------------------------------------------------------ boot
  function boot() {
    var store = loadStore();
    if (store.zhEdition && (store.lang === 'en' || store.lang === 'pt')) lang = store.lang;
    var hasStoredFilters = store.hidden && typeof store.hidden.length === 'number';
    if (hasStoredFilters) {
      for (var i = 0; i < store.hidden.length; i++) hidden[store.hidden[i]] = true;
    }
    if (store.collected && typeof store.collected.length === 'number') {
      for (var c = 0; c < store.collected.length; c++) {
        if (store.collected[c]) collected[String(store.collected[c])] = true;
      }
    }
    if (store.autoRemoveV2 && typeof store.autoRemoveNear === 'boolean') state.autoRemoveNear = store.autoRemoveNear;
    else state.autoRemoveNear = false;
    if (typeof store.hideCollected === 'boolean') state.hideCollected = store.hideCollected;
    if ($('chk-auto-remove')) $('chk-auto-remove').checked = state.autoRemoveNear;
    if ($('chk-hide-collected')) $('chk-hide-collected').checked = state.hideCollected;
    bindUi();
    setLanguage(lang, false);
    request('GET', '/data/config.json', null, function (err, c) {
      if (!err && c && typeof c === 'object') {
        cfg = c;
        if (!cfg.tiles) cfg.tiles = DEFAULT_CONFIG.tiles;
        if (!cfg.ui) cfg.ui = DEFAULT_CONFIG.ui;
      } else {
        toast('err', t('errConfig'));
      }
      initMap();
      initCalibPanel();
      initGamepad();
      clientLog('pagina aberta: ' + navigator.userAgent);
      loadCollectedFromServer(function () {
        request('GET', '/data/markers.json', null, function (err2, data) {
          if (err2 || !data) toast('err', t('errMarkers'));
          buildMarkers(data);
          if (!hasStoredFilters) {
            for (var cIdx = 0; cIdx < categories.length; cIdx++) {
              if (categories[cIdx].hidden) hidden[categories[cIdx].id] = true;
            }
          }
          renderGroupTabs();
          renderCategories();
          applyFilters();
          syncViewVisibility();
          pollGameMarkers(true);
        });
      });
      pollStatus();
      pollPlayer();
    });
  }

  if (!window.L) {
    document.body.innerHTML = '<p style="padding:24px">无法加载 Leaflet (/static/vendor/leaflet/leaflet.js).</p>';
    return;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, false);
  else boot();
})();
