import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const YoutubeSource = sequelize.define(
  "YoutubeSource",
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
    video_url: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    video_title: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    transcript: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
  },
  {
    tableName: "youtube_sources",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default YoutubeSource;
