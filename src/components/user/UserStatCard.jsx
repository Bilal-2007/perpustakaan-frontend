// src/components/user/UserStatCard.jsx
import React from 'react';

const UserStatCard = ({ 
  icon: Icon, 
  title, 
  value, 
  subtitle, 
  color = 'primary',
  trend,
  isLoading = false 
}) => {
  const colorClasses = {
    primary: 'bg-primary text-white',
    success: 'bg-success text-white',
    warning: 'bg-warning text-dark',
    danger: 'bg-danger text-white',
    info: 'bg-info text-white'
  };

  if (isLoading) {
    return (
      <div className="card border-0 shadow-sm h-100">
        <div className="card-body">
          <div className="d-flex align-items-center gap-3">
            <div className="placeholder-glow">
              <span className="placeholder rounded" style={{ width: '48px', height: '48px' }}></span>
            </div>
            <div className="flex-grow-1">
              <div className="placeholder-glow">
                <span className="placeholder col-7"></span>
                <span className="placeholder col-4"></span>
                <span className="placeholder col-6"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm h-100 hover-shadow transition-all">
      <div className="card-body">
        <div className="d-flex align-items-center gap-3">
          <div className={`rounded-3 p-3 ${colorClasses[color]}`}>
            <Icon size={24} />
          </div>
          
          <div className="flex-grow-1">
            <h6 className="text-muted mb-1 small">{title}</h6>
            <h3 className="mb-0 fw-bold">{value}</h3>
            {subtitle && (
              <small className="text-muted">{subtitle}</small>
            )}
            {trend && (
              <div className="mt-1">
                <span className={`badge ${trend.value > 0 ? 'bg-success' : 'bg-danger'} small`}>
                  {trend.value > 0 ? '↗' : '↘'} {Math.abs(trend.value)}%
                </span>
                <small className="text-muted ms-1">{trend.label}</small>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserStatCard;