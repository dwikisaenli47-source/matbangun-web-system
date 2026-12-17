package com.example.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "daily_material_needs")
data class DailyNeedEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val itemName: String,
    val requestedQty: Double,
    val unit: String,
    val purpose: String,
    val urgency: String = "Hari ini", // "Mendesak", "Hari ini", "Besok"
    val category: String = "Struktur & Cor",
    val status: String = "Dibutuhkan", // "Dibutuhkan", "Sedang Dibeli", "Selesai"
    val requestedBy: String = "Tukang",
    val createdAt: Long = System.currentTimeMillis(),
    val notes: String = ""
)
