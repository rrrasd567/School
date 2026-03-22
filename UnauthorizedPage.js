import React from "react";

const UnauthorizedPage = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
        <p className="text-lg">You do not have permission to view this page.</p>
      </div>
    </div>
  );
};

export default UnauthorizedPage;