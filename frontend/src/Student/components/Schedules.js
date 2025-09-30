import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5005/api";

const Schedules = ({ moduleId }) => {
  const [schedules, setSchedules] = useState([]);

  useEffect(() => {
    if (!moduleId) return; // wait until moduleId is available

    axios
      .get(`${API_URL}/teacher/modules/${moduleId}/schedules`) // hit teacher route
      .then((res) => setSchedules(res.data))
      .catch((err) => console.error("Error fetching schedules:", err));
  }, [moduleId]);

  return (
    <div>
      <h4 className="mb-3">Schedules</h4>
      {schedules.length === 0 ? (
        <p>No schedules available.</p>
      ) : (
        <ul className="list-group">
          {schedules.map((s) => (
            <li key={s._id} className="list-group-item">
              {s.module?.title || "Unknown Module"} –{" "}
              {new Date(s.date).toLocaleDateString()} @ {s.time}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Schedules;
