import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const AiReport = sequelize.define(
  "AiReport",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    session_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    summary: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    key_points: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    conclusion: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
  },
  {
    tableName: "ai_reports",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default AiReport;
