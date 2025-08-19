export type FaceitPlayer = {
  player_id: string;
  nickname: string;
  avatar?: string;
  country?: string;
  games?: Record<string, any>;
};

export type FaceitStats = {
  player_id: string;
  lifetime?: Record<string, any>;
  segments?: any[];
};

export type FaceitHistoryItem = {
  match_id: string;
  game: string;
  elo?: number;
  i1?: any;
  started_at?: number;
  finished_at?: number;
  teams?: any;
};
