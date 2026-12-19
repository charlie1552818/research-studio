export type WorkspaceView = 'overview' | 'framework' | 'reader' | 'artifacts';

export type DocumentCategory =
  | 'synthesis'
  | 'proposal-cn'
  | 'report-cn'
  | 'manuscript-en'
  | 'supplement-en'
  | 'reference';

export type TrackStage =
  | 'ready_to_submit'
  | 'manuscript_draft'
  | 'in_revision'
  | 'in_experiment'
  | 'planned';

export interface TocBookmark {
  level: 1 | 2 | 3;
  title: string;
  page: number;
}

export type WorkshopNoteTag = 'must-explain' | 'highlight' | 'defense' | 'code';

export interface WorkshopNoteBlock {
  tag: WorkshopNoteTag;
  body: string;
}

export interface WorkshopPageAnnotation {
  id: string;
  location: string;
  anchors: string[];
  blocks: WorkshopNoteBlock[];
}

export interface WorkshopPageGuide {
  pages: number[];
  pageLabel: string;
  zoneId: string;
  title: string;
  minutes: number;
  strategy?: string;
  annotations: WorkshopPageAnnotation[];
}

export interface WorkshopZone {
  id: string;
  code: string;
  timeRange: string;
  pageRange: string;
  startPage: number;
  title: string;
  focus: string;
}

export interface WorkshopCleaningRule {
  stage: string;
  scriptRef: string;
  archiveRelPath: string;
  scale: string;
  concurrency: string;
  rules: string[];
  auditProof: string;
  jumpPage: number;
}

export interface WorkshopScriptRef {
  step: string;
  script: string;
  archiveRelPath: string;
  ioSummary: string;
  keyLines: string[];
}

export interface WorkshopPitfallItem {
  id: string;
  title: string;
  answer: string;
  jumpPage?: number;
}

export interface WorkshopDefenseQa {
  num: number;
  question: string;
  answer: string;
  jumpPage: number;
  pageHint: string;
}

export interface DocumentWorkshopGuide {
  title: string;
  totalDurationLabel: string;
  subtitle: string;
  zones: WorkshopZone[];
  pageGuides: WorkshopPageGuide[];
  cleaningLogic?: WorkshopCleaningRule[];
  codeScripts: WorkshopScriptRef[];
  hiddenPitfalls: WorkshopPitfallItem[];
  defenseQas: WorkshopDefenseQa[];
}

export interface ResearchDocument {
  id: string;
  domainId: string;
  trackId: string | 'synthesis';
  refTrackIds?: string[];
  refCode?: string;
  title: string;
  subtitle: string;
  shortLabel: string;
  category: DocumentCategory;
  language: 'CN' | 'EN';
  pdfUrl: string;
  archivePath: string;
  pages: number;
  sizeMb: number;
  updatedLabel: string;
  abstract: string;
  toc: TocBookmark[];
  workshopGuide?: DocumentWorkshopGuide;
}

export interface PaperMetric {
  label: string;
  value: string;
}

export interface PaperTrack {
  id: string;
  code: string;
  titleCn: string;
  titleEn: string;
  targetJournal: string;
  stage: TrackStage;
  stageLabel: string;
  regimeTag: string;
  governingParam: string;
  coreFormulaLatex: string;
  coreFormulaCaption: string;
  summary: string;
  metrics: PaperMetric[];
  primaryDocIds: string[];
  synthesisJumpPage: number;
  submissionDirPath: string;
  figureCount: number;
  recentUpdate: string;
}

export interface FrameworkNode {
  id: string;
  step: string;
  trackId: string | 'synthesis';
  title: string;
  regime: string;
  parameter: string;
  mechanism: string;
  formulaLatex: string;
  outcome: string;
  jumpDocId: string;
  jumpPage: number;
}

export interface ArchiveDirectoryEntry {
  path: string;
  category: 'report' | 'submission' | 'code' | 'data' | 'reference' | 'meta';
  countSummary: string;
  description: string;
  trackId?: string;
}

export interface MilestoneItem {
  id: string;
  trackId: string;
  priority: 'high' | 'normal';
  category: 'submission' | 'experiment' | 'verification';
  title: string;
  detail: string;
  defaultDone: boolean;
  sourceRef?: string;
}

export interface ApparatusSpec {
  label: string;
  value: string;
  note?: string;
}

export interface ResearchDomain {
  id: string;
  code: string;
  name: string;
  shortName: string;
  subtitle: string;
  activePeriod: string;
  archiveRepoName: string;
  archiveRepoUrl: string;
  archiveVisibility: 'Private' | 'Public';
  archiveStats: {
    fileCount: number;
    sizeLabel: string;
    scriptSummary: string;
    referenceCount: number;
  };
  overviewLead: string;
  apparatus: ApparatusSpec[];
  synthesisDocIds: string[];
  tracks: PaperTrack[];
  documents: ResearchDocument[];
  frameworkSummary: string;
  frameworkNodes: FrameworkNode[];
  rebuildPipeline: string[];
  archiveEntries: ArchiveDirectoryEntry[];
  milestones: MilestoneItem[];
}

export interface PageNote {
  id: string;
  docId: string;
  page: number;
  text: string;
  createdAt: string;
}

export interface WorkbenchUserState {
  milestoneOverrides: Record<string, boolean>;
  pageNotes: PageNote[];
  trackMemos: Record<string, string>;
  recentDocs: Array<{
    docId: string;
    page: number;
    visitedAt: string;
  }>;
  lastPageByDoc: Record<string, number>;
}
