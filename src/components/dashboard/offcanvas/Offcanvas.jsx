import React from "react";
import Drawer from "@/components/ui/Drawer";

export default function Offcanvas({ show, handleClose, title, children }) {
  return (
    <Drawer show={show} onClose={handleClose} title={title}>
      {children}
    </Drawer>
  );
}
