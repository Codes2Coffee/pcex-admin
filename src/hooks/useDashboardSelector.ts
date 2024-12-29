
import { useEffect } from "react";
import { useDashboardStore } from "../store/useDashboardStore";

function useDashboardSelector(newValue: string): void {
  const { setSelected } = useDashboardStore();

  useEffect(() => {
    setSelected(newValue);
  }, [newValue, setSelected]);
}

export default useDashboardSelector;
