export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      boards: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          show_title: string;
          current_season: number;
          current_episode: number;
          description: string;
          spoiler_settings: Json;
          visibility: "private" | "share_link";
          share_token: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      nodes: {
        Row: {
          id: string;
          board_id: string;
          type: "character" | "event" | "place" | "object" | "mystery";
          name: string;
          actor_name: string | null;
          year_era: string | null;
          image_url: string | null;
          notes: string;
          tags: string[];
          color: string;
          spoiler_status: "safe" | "uncertain" | "spoiler_hidden";
          position_x: number;
          position_y: number;
          data: Json;
          created_at: string;
          updated_at: string;
        };
      };
      edges: {
        Row: {
          id: string;
          board_id: string;
          source_node_id: string;
          target_node_id: string;
          relationship_type: string;
          label: string;
          color: string;
          line_style: "solid" | "dashed" | "dotted";
          direction: "none" | "one_way" | "two_way";
          confidence: "confirmed" | "theory" | "unknown";
          spoiler_status: "safe" | "hidden_until_episode";
          data: Json;
          created_at: string;
          updated_at: string;
        };
      };
      image_assets: {
        Row: {
          id: string;
          board_id: string;
          node_id: string | null;
          image_url: string;
          thumbnail_url: string | null;
          source_url: string | null;
          source_domain: string | null;
          title: string | null;
          approved_by_user: boolean;
          safety_flags: Json;
          created_at: string;
        };
      };
      board_views: {
        Row: {
          id: string;
          board_id: string;
          name: string;
          type: "freeform" | "timeline" | "family_tree" | "theory_tree";
          viewport: Json;
          layout_data: Json;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
}
