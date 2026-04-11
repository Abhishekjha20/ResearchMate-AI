import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const ResearchSession = sequelize.define(
  "ResearchSession",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM("pdf", "youtube", "topic", "mixed"),
      allowNull: false,
      defaultValue: "topic",
    },
  },
  {
    tableName: "research_sessions",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default ResearchSession;
