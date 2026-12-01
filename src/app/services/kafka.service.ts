import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface KafkaTopic {
  name: string;
  partitions: number;
  replicationFactor: number;
  configs?: Record<string, string>;
}

export interface KafkaTopicRequest {
  name: string;
  partitions: number;
  replicationFactor: number;
}

export interface KafkaPartitionsRequest {
  partitions: number;
}

export interface KafkaTopicConfigRequest {
  configs: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class KafkaService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/kafka`;

  listTopics(): Observable<KafkaTopic[]> {
    return this.http.get<KafkaTopic[]>(`${this.endpoint}/topics`);
  }

  createTopic(topic: KafkaTopicRequest): Observable<void> {
    return this.http.post<void>(`${this.endpoint}/topics`, topic);
  }

  getTopic(name: string): Observable<KafkaTopic> {
    return this.http.get<KafkaTopic>(`${this.endpoint}/topics/${encodeURIComponent(name)}`);
  }

  deleteTopic(name: string): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/topics/${encodeURIComponent(name)}`);
  }

  updatePartitions(name: string, request: KafkaPartitionsRequest): Observable<void> {
    return this.http.put<void>(
      `${this.endpoint}/topics/${encodeURIComponent(name)}/partitions`,
      request
    );
  }

  updateConfig(name: string, request: KafkaTopicConfigRequest): Observable<void> {
    return this.http.put<void>(
      `${this.endpoint}/topics/${encodeURIComponent(name)}/config`,
      request
    );
  }

  listConsumerGroups(): Observable<unknown[]> {
    return this.http.get<unknown[]>(`${this.endpoint}/consumer-groups`);
  }
}
