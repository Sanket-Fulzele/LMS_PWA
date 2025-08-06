// types/PickupTimeline.ts
export interface PickupTimelineLog {
  logId: number;
  comment: string;
  genericComment: string;
  createdAt: string; // keep as string for parsing/display
}

export interface PickupTimelineGroup {
  pickupStatusId: number;
  statusName: string;
  logDetails: PickupTimelineLog[];
}

