import axios from 'axios';
import authService from './auth.service';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const createAuthHeader = () => {
  const user = authService.getCurrentUser();
  if (user && user.token) {
    return { Authorization: `Bearer ${user.token}` };
  }
  return {};
};

export interface DashboardStats {
  stats: {
    totalUsers: number;
    activeUsers: number;
    inactiveUsers: number;
    totalGroups: number;
    activeGroups: number;
    totalPermissions: number;
    totalMenus: number;
    activeMenus: number;
    recentLogins: number;
  };
  userGrowthData: Array<{
    date: string;
    day: string;
    newUsers: number;
    logins: number;
  }>;
  groupDistribution: Array<{
    id: number;
    name: string;
    value: number;
    description: string;
  }>;
  permissionUsage: Array<{
    resource: string;
    create: number;
    view: number;
    edit: number;
    delete: number;
    total: number;
  }>;
  recentActivities: Array<{
    user: string;
    email: string;
    action: string;
    time: string;
    type: string;
  }>;
  systemHealth: {
    status: string;
    database: string;
    uptime: number;
    memory: any;
    timestamp: string;
  };
}

const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    const response = await axios.get(`${API_URL}/dashboard/stats`, {
      headers: createAuthHeader()
    });
    return response.data;
  },

  async getUserActivity(days: number = 30) {
    const response = await axios.get(`${API_URL}/dashboard/user-activity`, {
      params: { days },
      headers: createAuthHeader()
    });
    return response.data;
  },

  async getSystemMetrics() {
    const response = await axios.get(`${API_URL}/dashboard/system-metrics`, {
      headers: createAuthHeader()
    });
    return response.data;
  }
};

export default dashboardService;