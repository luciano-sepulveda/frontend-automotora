import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface RabbitQueue {
  name: string;
  durable: boolean;
}

export interface RabbitExchange {
  name: string;
  type: string;
  durable: boolean;
}

export interface RabbitBinding {
  queue: string;
  exchange: string;
  routingKey: string;
}

@Injectable({ providedIn: 'root' })
export class RabbitmqService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = environment.apiUrl;

  listQueues(): Observable<RabbitQueue[]> {
    return this.http.get<RabbitQueue[]>(`${this.endpoint}/queues`);
  }

  createQueue(queue: RabbitQueue): Observable<void> {
    return this.http.post<void>(`${this.endpoint}/queues`, queue);
  }

  deleteQueue(name: string): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/queues/${encodeURIComponent(name)}`);
  }

  createExchange(exchange: RabbitExchange): Observable<void> {
    return this.http.post<void>(`${this.endpoint}/exchanges`, exchange);
  }

  deleteExchange(name: string): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/exchanges/${encodeURIComponent(name)}`);
  }

  createBinding(binding: RabbitBinding): Observable<void> {
    return this.http.post<void>(`${this.endpoint}/bindings`, binding);
  }

  deleteBinding(binding: RabbitBinding): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/bindings`, { body: binding });
  }
}
