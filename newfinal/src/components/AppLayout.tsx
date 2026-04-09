import React from "react";

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background p-4">
      {children}
    </div>
  );
};

export default AppLayout;