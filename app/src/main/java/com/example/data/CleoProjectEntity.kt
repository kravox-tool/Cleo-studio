package com.example.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "cleo_projects")
data class CleoProjectEntity(
    @PrimaryKey val id: String,
    val fileName: String,
    val format: String,
    val description: String,
    val sourceCode: String,
    val compiledBase64: String,
    val byteSize: Int,
    val updatedAt: Long
)
