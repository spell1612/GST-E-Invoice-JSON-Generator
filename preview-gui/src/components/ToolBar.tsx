import { ToolbarProps } from "../types/type";
import Button from "./Button";

const ToolBar = ({ exportData, resetData }: ToolbarProps) => {
  return (
    <div className="w-100 toolbar">
      <div className="py-1 mx-5 d-flex gap-3 justify-content-end align-items-center mt-1">
        <Button onClick={resetData} className="btn-secondary" text="Reset All" icon="restart_alt" />
        <Button onClick={exportData} className="btn-primary" text="Download" icon="download" />
      </div>
    </div>
  );
};

export default ToolBar;
