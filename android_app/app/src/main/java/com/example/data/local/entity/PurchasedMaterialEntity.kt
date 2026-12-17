package com.example.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "purchased_materials")
data class PurchasedMaterialEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String,
    val brand: String,
    val unitPrice: Double,
    val quantity: Double,
    val unit: String,
    val totalPrice: Double,
    val purpose: String,
    val category: String,
    val purchasedAt: Long = System.currentTimeMillis(),
    val buyerName: String = "Mandor",
    val storeName: String = "",
    val isVerified: Boolean = false
)
