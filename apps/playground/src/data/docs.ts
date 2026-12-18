export interface FeatureItem {
  tag: string;
  title: string;
  description: string;
}

export interface CodeExample {
  id: string;
  label: string;
  filename: string;
  code: string;
}

export interface ApiRow {
  name: string;
  type: string;
  defaultOrSignature: string;
  description: string;
}

export const HERO_STATS = [
  { value: '0', label: 'Runtime Deps' },
  { value: '17 kB', label: 'Core Gzip' },
  { value: 'ESM · CJS · UMD', label: 'Module Targets' },
  { value: 'React 18/19', label: 'Official Wrapper' },
  { value: 'ARIA + @container', label: 'Accessible & Responsive' },
];

export const FEATURES: FeatureItem[] = [
  {
    tag: 'CORE',
    title: 'Zero-Dependency & Clean Teardown',
    description:
      '비디오·오디오 엘리먼트를 단일 API로 래핑하며, 모든 리스너를 AbortController와 ResizeObserver로 관리해 destroy() 시 누수 없이 원본 DOM을 완벽 복원합니다.',
  },
  {
    tag: 'SKINS',
    title: 'Hot-Swappable Skins & Design Tokens',
    description:
      '런타임 <script> 주입 없이 정적 ESM/CSS로 동작합니다. --mp-* CSS 변수와 registerSkin()으로 재생 중에도 끊김 없이 스킨을 교체할 수 있습니다.',
  },
  {
    tag: 'WEBVTT',
    title: 'Subtitles, Chapters & Sprite Thumbnails',
    description:
      'WebVTT 자막 오버레이, 프로그레스 바 챕터 마커, xywh 스프라이트 썸네일 호버 프리뷰를 외부 라이브러리 없이 코어에 기본 내장했습니다.',
  },
  {
    tag: 'STREAMING',
    title: 'Pluggable HLS & DASH Adapters',
    description:
      'Safari 네이티브 HLS 자동 감지와 hls.js / dash.js 선택 주입을 지원하는 SourceAdapter 인터페이스로 코어 무게를 늘리지 않고 ABR 화질 전환을 제공합니다.',
  },
  {
    tag: 'WEB APIS',
    title: 'PiP, Media Session & Container Queries',
    description:
      'Picture-in-Picture, OS 잠금화면/미디어 키 연동(Media Session API), iOS·CSS 폴백 풀스크린, 50ms 폴링 없는 @container 반응형 컨트롤을 제공합니다.',
  },
  {
    tag: 'REACT',
    title: 'First-Class React Wrapper',
    description:
      '@dohoons/mplayer-react의 <MPlayer /> 컴포넌트와 useMPlayer 훅은 React StrictMode 이중 마운트 환경에서도 안전하게 동작합니다.',
  },
];

export const CODE_EXAMPLES: CodeExample[] = [
  {
    id: 'vanilla',
    label: 'Vanilla TS',
    filename: 'main.ts',
    code: `import { MPlayer } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css';

const player = new MPlayer('#hero-video', {
  skin: 'basic', // 'basic' | 'minimal' | custom SkinDefinition
  aspectRatio: '16 / 9',
  volume: 0.8,
  subtitles: [
    { src: './media/subtitles-ko.vtt', srclang: 'ko', label: '한국어', default: true },
  ],
  chapters: './media/chapters.vtt',
  thumbnails: './media/thumbnails.vtt',
});

player.on('chapterchange', ({ chapter }) => {
  console.log('Now playing:', chapter?.title);
});`,
  },
  {
    id: 'react',
    label: 'React',
    filename: 'VideoCard.tsx',
    code: `import { useRef } from 'react';
import { MPlayer, type MPlayerHandle } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/styles.css';

export function VideoCard() {
  const ref = useRef<MPlayerHandle>(null);

  return (
    <MPlayer
      ref={ref}
      type="video"
      skin="minimal"
      src="./media/VfE_html5.mp4"
      poster="./media/poster.png"
      aspectRatio="16 / 9"
      theme={{ accent: '#ef4444' }}
      onChapterChange={({ chapter }) => console.log(chapter?.title)}
    />
  );
}`,
  },
  {
    id: 'streaming',
    label: 'HLS / DASH',
    filename: 'streaming.ts',
    code: `import { MPlayer, createHlsAdapter, createDashAdapter } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css';

const player = new MPlayer('#live-video', {
  skin: 'basic',
  src: 'https://example.com/live/master.m3u8',
  adapters: [
    createHlsAdapter({
      Hls: () => import('hls.js').then((m) => m.default),
    }),
    createDashAdapter({
      dashjs: () => import('dashjs'),
    }),
  ],
});

player.on('qualitieschange', ({ qualities }) => {
  console.log('Available qualities:', qualities);
});`,
  },
  {
    id: 'skin',
    label: 'Custom Skin',
    filename: 'my-skin.ts',
    code: `import { MPlayer, ICONS, registerSkin } from '@dohoons/mplayer';

// data-mp-* 슬롯만 배치하면 모든 버튼·슬라이더·ARIA·자막이 자동 연결됩니다
registerSkin({
  name: 'compact-bar',
  render({ mediaType }) {
    const root = document.createElement('div');
    root.className = \`mp-root mp-is-\${mediaType}\`;
    root.setAttribute('tabindex', '0');
    root.innerHTML = \`
      <div class="mp-media" data-mp-media></div>
      <div class="mp-controls" data-mp-controls>
        <button data-mp-play>\${ICONS.play}</button>
        <div class="mp-slider" data-mp-progress>
          <div class="mp-slider-rail"><div class="mp-slider-fill" data-mp-slider-fill></div></div>
        </div>
        <span data-mp-time-current>00:00</span>
      </div>\`;
    return root;
  },
});

new MPlayer('#video', { skin: 'compact-bar' });`,
  },
];

export const API_OPTIONS: ApiRow[] = [
  { name: 'skin', type: 'string | SkinDefinition', defaultOrSignature: "'basic'", description: '내장 스킨(basic, minimal) 또는 커스텀 스킨 정의' },
  { name: 'theme', type: 'Record<string, string>', defaultOrSignature: 'undefined', description: 'CSS 변수(--mp-*) 오버라이드 맵 (예: { accent: "#06b6d4" })' },
  { name: 'src', type: 'string | SourceItem[]', defaultOrSignature: 'undefined', description: '단일 URL 또는 멀티 포맷/MIME 소스 배열' },
  { name: 'aspectRatio', type: 'string', defaultOrSignature: 'undefined', description: '비디오 컨테이너 종횡비 (예: "16 / 9")' },
  { name: 'flexible', type: 'boolean', defaultOrSignature: 'false', description: '부모 컨테이너를 100% 채우는 absolute 레이아웃 활성화' },
  { name: 'subtitles', type: 'SubtitleTrack[]', defaultOrSignature: '[]', description: 'WebVTT 자막 트랙 목록 (다국어 전환 및 기본 트랙 지원)' },
  { name: 'chapters', type: 'ChapterItem[] | string', defaultOrSignature: 'undefined', description: '챕터 배열 또는 WebVTT 파일 URL/텍스트' },
  { name: 'thumbnails', type: 'string | ThumbnailResolver', defaultOrSignature: 'undefined', description: 'WebVTT 스프라이트(xywh) URL 또는 커스텀 썸네일 함수' },
  { name: 'playlist', type: 'PlaylistItem[]', defaultOrSignature: '[]', description: '멀티 트랙 플레이리스트 (repeat/shuffle 연동)' },
  { name: 'adapters', type: 'SourceAdapter[]', defaultOrSignature: '[]', description: 'HLS / DASH 등 커스텀 스트리밍 어댑터 체인' },
  { name: 'contextMenu', type: 'boolean | ContextMenuItem[]', defaultOrSignature: 'true', description: '기본 우클릭 메뉴 사용 또는 커스텀 트리 메뉴 지정' },
  { name: 'keyboard', type: 'boolean | KeyboardConfig', defaultOrSignature: 'true', description: '포커스 스코프 단축키 및 탐색/볼륨 스텝 설정' },
  { name: 'mediaSession', type: 'boolean | MediaMetadataConfig', defaultOrSignature: 'true', description: 'OS 미디어 키 및 메타데이터(Media Session API) 연동' },
];

export const API_METHODS: ApiRow[] = [
  { name: 'play() / pause() / togglePlay()', type: 'Method', defaultOrSignature: 'Promise<void> | this', description: '재생, 일시정지, 재생 토글' },
  { name: 'seek(sec) / seekBy(delta)', type: 'Method', defaultOrSignature: 'this', description: '지정 초로 이동 또는 상대 시간 점프' },
  { name: 'setSkin(skin) / setTheme(tokens)', type: 'Method', defaultOrSignature: 'this', description: '스트림 유지 상태로 스킨 핫스왑 / CSS 토큰 갱신' },
  { name: 'setSource(src, meta?)', type: 'Method', defaultOrSignature: 'Promise<void>', description: '어댑터 자동 매칭으로 소스 교체 및 메타데이터 갱신' },
  { name: 'setSubtitle(idx) / toggleSubtitles()', type: 'Method', defaultOrSignature: 'this', description: '자막 트랙 선택(-1은 끄기) 및 토글' },
  { name: 'seekToChapter(idx)', type: 'Method', defaultOrSignature: 'this', description: '특정 챕터 시작 시점으로 이동' },
  { name: 'playTrack(idx) / nextTrack() / prevTrack()', type: 'Method', defaultOrSignature: 'Promise<void>', description: '플레이리스트 트랙 전환' },
  { name: 'getQualities() / setQuality(id)', type: 'Method', defaultOrSignature: 'QualityLevel[] | this', description: '어댑터 ABR 화질 목록 조회 및 수동/자동 전환' },
  { name: 'toggleFullscreen() / togglePiP()', type: 'Method', defaultOrSignature: 'Promise<void>', description: '전체화면 및 Picture-in-Picture 토글' },
  { name: 'on(evt, fn) / once(evt, fn) / off(evt, fn?)', type: 'Method', defaultOrSignature: '() => void', description: '타입 안전 이벤트 구독(해제 함수 반환)' },
  { name: 'destroy()', type: 'Method', defaultOrSignature: 'void', description: '모든 리스너·옵저버·어댑터 정리 및 원본 엘리먼트 복원' },
];

export const API_EVENTS: ApiRow[] = [
  { name: 'ready / destroy', type: 'Lifecycle', defaultOrSignature: '{ player }', description: '플레이어 초기화 완료 / 제거 직전' },
  { name: 'play / pause / timeupdate / ended', type: 'Native Media', defaultOrSignature: 'Event', description: 'HTMLMediaElement 표준 22종 이벤트 전체 지원' },
  { name: 'skinchange', type: 'UI', defaultOrSignature: '{ skin }', description: '스킨 변경 시 발생' },
  { name: 'resize', type: 'UI', defaultOrSignature: '{ width, height, tier }', description: 'ResizeObserver 기반 컨테이너 크기 및 sm/md/lg 티어 변경' },
  { name: 'chapterchange / chaptersloaded', type: 'Chapters', defaultOrSignature: '{ chapter, index }', description: '현재 챕터 전환 / 챕터 파싱 완료' },
  { name: 'trackchange / playlistchange', type: 'Playlist', defaultOrSignature: '{ item, index }', description: '플레이리스트 트랙 전환 / 목록 변경' },
  { name: 'subtitlechange', type: 'Subtitles', defaultOrSignature: '{ track, index }', description: '활성 자막 트랙 변경' },
  { name: 'qualitieschange / qualitychange', type: 'Streaming', defaultOrSignature: '{ qualities } / { quality, id }', description: 'HLS/DASH 화질 목록 발견 및 전환' },
  { name: 'fullscreenchange / pipchange', type: 'Web API', defaultOrSignature: '{ isFullscreen } / { isPiP }', description: '전체화면 및 PiP 상태 변경' },
];

export const KEYBOARD_SHORTCUTS = [
  { keys: 'Space / K', action: '재생 · 일시정지' },
  { keys: '← / →', action: '±5초 탐색' },
  { keys: 'J / L', action: '±10초 탐색' },
  { keys: '↑ / ↓', action: '볼륨 ±5%' },
  { keys: 'M', action: '음소거 토글' },
  { keys: 'F', action: '전체화면 토글' },
  { keys: 'P', action: 'Picture-in-Picture' },
  { keys: 'C', action: '자막 토글' },
  { keys: '0 – 9', action: '0% ~ 90% 구간 점프' },
];

export const CSS_TOKENS: ApiRow[] = [
  { name: '--mp-accent', type: 'Color', defaultOrSignature: '#f59e0b', description: '진행바·활성 버튼·포커스 링 강조 색상' },
  { name: '--mp-accent-glow', type: 'Color', defaultOrSignature: 'rgba(245,158,11,.35)', description: '슬라이더 썸 글로우 색상' },
  { name: '--mp-bg', type: 'Color', defaultOrSignature: '#0b0c10', description: '플레이어 배경 색상' },
  { name: '--mp-text / --mp-text-muted', type: 'Color', defaultOrSignature: '#f4f5f7', description: '컨트롤 아이콘 및 타임코드 텍스트 색상' },
  { name: '--mp-radius', type: 'Length', defaultOrSignature: '12px', description: '플레이어 외곽 모서리 반경' },
  { name: '--mp-control-height', type: 'Length', defaultOrSignature: '46px', description: '컨트롤 바 높이 (자막 오버레이 위치 계산에 자동 반영)' },
];
