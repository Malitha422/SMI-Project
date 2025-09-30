import React from "react";

const ModuleCard = ({ module }) => {
  return (
    <div className="card mb-2 shadow-sm">
      <div className="card-body">
        <h6>{module.code} - {module.title}</h6>
        <p className="text-muted">{module.description}</p>
      </div>
    </div>
  );
};

export default ModuleCard;
