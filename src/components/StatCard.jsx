import React from "react";

const StatCard = ({ title, value, icon: Icon, color, subtext }) => {
  // Mapping warna untuk efek neon menyala
  const colors = {
    primary: { bg: "#667eea", shadow: "rgba(102, 126, 234, 0.5)" },
    danger: { bg: "#ef4444", shadow: "rgba(239, 68, 68, 0.5)" },
    cyan: { bg: "#06b6d4", shadow: "rgba(6, 182, 212, 0.5)" },
    orange: { bg: "#f59e0b", shadow: "rgba(245, 158, 11, 0.5)" },
  };

  const selectedColor = colors[color] || colors.primary;

  return (
    <div className="col-md-3">
      <div 
        className="card border-0 rounded-4 p-4 position-relative overflow-hidden"
        style={{ 
          transition: "all 0.3s ease",
          cursor: "default",
          background: "#fff",
          // Efek menyala di bawah kotak
          boxShadow: `0 10px 20px -10px ${selectedColor.shadow}, 0 4px 6px -2px rgba(0,0,0,0.05)`
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-5px)";
          e.currentTarget.style.boxShadow = `0 20px 25px -5px ${selectedColor.shadow}`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = `0 10px 20px -10px ${selectedColor.shadow}`;
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <div 
            className="p-3 rounded-3 text-white"
            style={{ background: selectedColor.bg }}
          >
            <Icon size={24} />
          </div>
          <div>
            <p className="text-muted small mb-0 fw-bold">{title}</p>
            <h3 className="fw-bold mb-0">{value}</h3>
          </div>
        </div>
        <div className="mt-3">
            <small className="text-muted">{subtext}</small>
        </div>
        {/* Garis menyala di paling bawah kartu */}
        <div 
          style={{ 
            position: 'absolute', 
            bottom: 0, 
            left: 0, 
            right: 0, 
            height: '4px', 
            background: selectedColor.bg,
            boxShadow: `0 -2px 10px ${selectedColor.shadow}`
          }}
        />
      </div>
    </div>
  );
};



export default StatCard;
