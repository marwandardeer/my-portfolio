export default function DashboardOverview() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Total Profile Views</h2>
          <p className="text-3xl font-bold text-foreground">0</p>
        </div>
        <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Total Projects</h2>
          <p className="text-3xl font-bold text-foreground">0</p>
        </div>
        <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Unread Messages</h2>
          <p className="text-3xl font-bold text-foreground">0</p>
        </div>
      </div>
      {/* Chart placeholder */}
      <div className="bg-card border border-border p-6 rounded-lg shadow-sm h-64 flex items-center justify-center">
        <p className="text-muted-foreground">Traffic Chart Analytics (Coming Soon)</p>
      </div>
    </div>
  );
}
