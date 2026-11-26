package com.example.data

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface CleoProjectDao {
    @Query("SELECT * FROM cleo_projects ORDER BY updatedAt DESC")
    fun observeAll(): Flow<List<CleoProjectEntity>>

    @Query("SELECT * FROM cleo_projects ORDER BY updatedAt DESC")
    suspend fun getAllOnce(): List<CleoProjectEntity>

    @Query("SELECT COUNT(*) FROM cleo_projects")
    suspend fun count(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(project: CleoProjectEntity)

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertAllIgnore(projects: List<CleoProjectEntity>)

    @Query("DELETE FROM cleo_projects WHERE id = :id")
    suspend fun deleteById(id: String)
}
