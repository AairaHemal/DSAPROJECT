import React from "react";
import AppHeader from "./AppHeader";

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <AppHeader />
      <div className="min-h-screen bg-background p-4">
        <div className="container max-w-7xl">{children}</div>
      </div>
    </>
  );
};

export default AppLayout;
