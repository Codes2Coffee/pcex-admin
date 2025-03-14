export const getDeliveryStatus = (statusCode: number): { label: string; color: string } => {
    const statusMap: Record<number, { label: string; color: string }> = {
      0: { label: 'Cancelled', color: 'red' },
      1: { label: 'Delivered', color: 'green' },
      2: { label: 'Pending', color: 'yellow' },
      3: { label: 'In Transit', color: 'blue' },
    };

    return statusMap[statusCode] || { label: 'Unknown Status', color: 'gray' };
  };

  export const getParcelStatus = (statusCode: number): { label: string; color: string } => {
    const statusMap: Record<number, { label: string; color: string }> = {
      0: { label: "Cancelled", color: "red" },
      1: { label: "Delivered", color: "green" },
      2: { label: "Pending", color: "yellow" },
      3: { label: "In Hub", color: "blue" },
      4: { label: "Assigned", color: "purple" },
      5: { label: "In Transit", color: "teal" },
    };
  
    return statusMap[statusCode] || { label: "Unknown Status", color: "gray" };
  };
  