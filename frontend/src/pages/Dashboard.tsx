import React, { useEffect, useState } from 'react';
import dashboardService, { DashboardStats } from '../services/dashboard.service';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import {
  IconUsers,
  IconUserCheck,
  IconShield,
  IconLock,
  IconMenu2,
  IconTrendingUp,
  IconTrendingDown,
  IconActivity
} from '@tabler/icons-react';

const Dashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
    // Refresh every 60 seconds
    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      
      const data = await dashboardService.getStats();
      setDashboardData(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  const getActivityBadgeClass = (type: string) => {
    switch(type) {
      case 'success': return 'badge bg-success';
      case 'error': return 'badge bg-danger';
      case 'warning': return 'badge bg-warning';
      case 'info': return 'badge bg-info';
      default: return 'badge bg-secondary';
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="container-xl">
          <div className="page-header">
            <div className="row align-items-center">
              <div className="col">
                <h2 className="page-title">Dashboard</h2>
              </div>
            </div>
          </div>
          <div className="page-body">
            <div className="container-xl">
              <div className="text-center py-4">
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrapper">
        <div className="container-xl">
          <div className="page-header">
            <div className="row align-items-center">
              <div className="col">
                <h2 className="page-title">Dashboard</h2>
              </div>
            </div>
          </div>
          <div className="page-body">
            <div className="container-xl">
              <div className="alert alert-danger" role="alert">
                <h4 className="alert-title">Error!</h4>
                <div className="text-secondary">{error}</div>
              </div>
              <button className="btn btn-primary" onClick={() => fetchDashboardData()}>
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!dashboardData) return null;

  const { stats, userGrowthData, groupDistribution, permissionUsage, recentActivities, systemHealth } = dashboardData;

  return (
    <div className="page-wrapper">
      <div className="container-xl">
        {/* Page header */}
        <div className="page-header d-print-none">
          <div className="row align-items-center">
            <div className="col">
              <div className="page-pretitle">Overview</div>
              <h2 className="page-title">Dashboard</h2>
            </div>
            <div className="col-auto ms-auto">
              <div className="btn-list">
                <button 
                  className="btn btn-primary d-none d-sm-inline-block"
                  onClick={() => fetchDashboardData(true)}
                  disabled={refreshing}
                >
                  {refreshing ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Refreshing...
                    </>
                  ) : (
                    <>
                      <IconActivity className="icon" />
                      Refresh
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Page body */}
        <div className="page-body">
          <div className="container-xl">
            <div className="row row-deck row-cards">
              
              {/* Stats Cards */}
              <div className="col-sm-6 col-lg-3">
                <div className="card">
                  <div className="card-body">
                    <div className="d-flex align-items-center">
                      <div className="subheader">Total Users</div>
                      <div className="ms-auto lh-1">
                        <IconUsers className="text-blue" />
                      </div>
                    </div>
                    <div className="h1 mb-3">{stats.totalUsers}</div>
                    <div className="d-flex mb-2">
                      <div>Active users</div>
                      <div className="ms-auto">
                        <span className="text-green d-inline-flex align-items-center lh-1">
                          {stats.activeUsers}
                        </span>
                      </div>
                    </div>
                    <div className="progress progress-sm">
                      <div 
                        className="progress-bar bg-blue" 
                        style={{ width: `${(stats.activeUsers / stats.totalUsers) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-lg-3">
                <div className="card">
                  <div className="card-body">
                    <div className="d-flex align-items-center">
                      <div className="subheader">Groups</div>
                      <div className="ms-auto lh-1">
                        <IconShield className="text-green" />
                      </div>
                    </div>
                    <div className="h1 mb-3">{stats.totalGroups}</div>
                    <div className="d-flex mb-2">
                      <div>Active groups</div>
                      <div className="ms-auto">
                        <span className="text-green d-inline-flex align-items-center lh-1">
                          {stats.activeGroups}
                        </span>
                      </div>
                    </div>
                    <div className="progress progress-sm">
                      <div 
                        className="progress-bar bg-green" 
                        style={{ width: `${(stats.activeGroups / stats.totalGroups) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-lg-3">
                <div className="card">
                  <div className="card-body">
                    <div className="d-flex align-items-center">
                      <div className="subheader">Permissions</div>
                      <div className="ms-auto lh-1">
                        <IconLock className="text-orange" />
                      </div>
                    </div>
                    <div className="h1 mb-3">{stats.totalPermissions}</div>
                    <div className="d-flex mb-2">
                      <div>Resources covered</div>
                      <div className="ms-auto">
                        <span className="text-green d-inline-flex align-items-center lh-1">
                          {permissionUsage.length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-lg-3">
                <div className="card">
                  <div className="card-body">
                    <div className="d-flex align-items-center">
                      <div className="subheader">Recent Logins</div>
                      <div className="ms-auto lh-1">
                        <IconUserCheck className="text-purple" />
                      </div>
                    </div>
                    <div className="h1 mb-3">{stats.recentLogins}</div>
                    <div className="d-flex mb-2">
                      <div>Last 24 hours</div>
                      <div className="ms-auto">
                        <span className="text-green d-inline-flex align-items-center lh-1">
                          <IconTrendingUp className="icon" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* User Growth Chart */}
              <div className="col-lg-6">
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">User Activity (Last 7 Days)</h3>
                  </div>
                  <div className="card-body">
                    <div className="chart-container" style={{ height: '240px' }}>
                      <table className="table table-sm table-borderless">
                        <thead>
                          <tr>
                            <th>Day</th>
                            <th>New Users</th>
                            <th>Logins</th>
                          </tr>
                        </thead>
                        <tbody>
                          {userGrowthData.map((data, index) => (
                            <tr key={index}>
                              <td>{data.day}</td>
                              <td>
                                <span className="badge bg-blue">{data.newUsers}</span>
                              </td>
                              <td>
                                <span className="badge bg-green">{data.logins}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Group Distribution */}
              <div className="col-lg-6">
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">User Distribution by Groups</h3>
                  </div>
                  <div className="card-body">
                    <div className="divide-y">
                      {groupDistribution.map((group) => (
                        <div key={group.id} className="row">
                          <div className="col-auto">
                            <span className="avatar avatar-sm bg-blue-lt">
                              {group.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="col">
                            <div className="text-truncate">
                              <strong>{group.name}</strong>
                            </div>
                            <div className="text-muted">{group.description}</div>
                          </div>
                          <div className="col-auto align-self-center">
                            <span className="badge bg-blue-lt">{group.value} users</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Permission Usage */}
              <div className="col-lg-12">
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">Permission Distribution by Resource</h3>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-vcenter card-table">
                      <thead>
                        <tr>
                          <th>Resource</th>
                          <th>Create</th>
                          <th>View</th>
                          <th>Edit</th>
                          <th>Delete</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {permissionUsage.map((resource, index) => (
                          <tr key={index}>
                            <td className="text-muted">{resource.resource}</td>
                            <td>
                              <span className="badge bg-blue">{resource.create}</span>
                            </td>
                            <td>
                              <span className="badge bg-green">{resource.view}</span>
                            </td>
                            <td>
                              <span className="badge bg-yellow">{resource.edit}</span>
                            </td>
                            <td>
                              <span className="badge bg-red">{resource.delete}</span>
                            </td>
                            <td>
                              <strong>{resource.total}</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Recent Activities */}
              <div className="col-lg-6">
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">Recent Activities</h3>
                  </div>
                  <div className="list-group list-group-flush list-group-hoverable">
                    {recentActivities.map((activity, index) => (
                      <div key={index} className="list-group-item">
                        <div className="row align-items-center">
                          <div className="col-auto">
                            <span className="avatar avatar-sm">
                              {activity.user.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="col text-truncate">
                            <span className="text-body d-block">{activity.user}</span>
                            <div className="d-block text-muted text-truncate mt-n1">
                              {activity.action} - {formatTimeAgo(activity.time)}
                            </div>
                          </div>
                          <div className="col-auto">
                            <span className={getActivityBadgeClass(activity.type)}>
                              {activity.type}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* System Health */}
              <div className="col-lg-6">
                <div className="card">
                  <div className="card-header">
                    <h3 className="card-title">System Health</h3>
                  </div>
                  <div className="card-body">
                    <div className="divide-y">
                      <div className="row">
                        <div className="col-auto">
                          <span className="status-indicator status-green"></span>
                        </div>
                        <div className="col">
                          <div className="text-truncate">
                            <strong>System Status</strong>
                          </div>
                          <div className="text-muted">{systemHealth.status}</div>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-auto">
                          <span className="status-indicator status-green"></span>
                        </div>
                        <div className="col">
                          <div className="text-truncate">
                            <strong>Database</strong>
                          </div>
                          <div className="text-muted">{systemHealth.database}</div>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col">
                          <div className="text-truncate">
                            <strong>Uptime</strong>
                          </div>
                          <div className="text-muted">
                            {Math.floor(systemHealth.uptime / 3600)} hours
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;