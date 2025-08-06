
import React, { useEffect, useState } from "react";
import { PickupTimelineGroup } from "../interfaces/PickupTimeline";
import { APIs } from "../services/HttpService";
import { FiShoppingBag } from "react-icons/fi"; 
import "./ScheduledTasks/PickupTimeline.css";
import axios from 'axios';


interface PickupTimelineProps {
  pickupId: number;
  manualTrigger?: any;
  onLoaded?: (data: PickupTimelineGroup[]) => void;
}

const PickupTimeline: React.FC<PickupTimelineProps> = ({
  pickupId,
  manualTrigger,
  onLoaded,
}) => {
  const [timeline, setTimeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTimeline = async () => {
    if (!pickupId) return;
    setLoading(true);
    try {
      const rawData = await APIs.pickup.GetLogTimeline(pickupId);

      console.log(rawData)
      const flatTimeline = rawData.flatMap((group: PickupTimelineGroup) =>
        group.logDetails.map((log) => ({
          ...log,
          statusName: group.statusName,
          pickupStatusId: group.pickupStatusId,
        }))
      );
      console.log("Flat Timeline:", flatTimeline);
      setTimeline(flatTimeline);
      onLoaded?.(rawData);

    } catch (error) {
      console.error("Failed to load pickup timeline:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimeline();
  }, [pickupId, manualTrigger]);

  if (loading) return <div>Loading timeline...</div>;

  // Find the last completed step (sorted by time)
  const lastActiveIdx =
    timeline.findIndex((step) => !step.comment && !step.genericComment) === -1
      ? timeline.length - 1
      : timeline.findIndex((step) => !step.comment && !step.genericComment) - 1;

  // Calculate percent for green line
  const activePercent =
    timeline.length > 1
      ? ((lastActiveIdx + 0.5) / (timeline.length - 1)) * 100
      : 100;


  return (
    <div className="timeline-card">
      <div className="order-timeline" style={{ position: "relative" }}>
        <div
          className="timeline-vertical-line"
          style={
            { "--active-percent": `${activePercent}%` } as React.CSSProperties
          }
        />
        {timeline.map((step, idx) => {
          let stepClass = "upcoming";
          if (idx < lastActiveIdx) stepClass = "completed";
          else if (idx === lastActiveIdx) stepClass = "current";

          return (
            <div key={step.logId} className={`timeline-step ${stepClass}`}>
              <span className="timeline-marker"></span>
              <div>
                <strong>{step.statusName}</strong>
                <div className="timeline-date">
                  {new Date(step.createdAt).toLocaleString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </div>
                {step.comment || step.genericComment ? (
                  <div className="timeline-comment">
                    {step.comment || step.genericComment}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );


};

export default PickupTimeline;
