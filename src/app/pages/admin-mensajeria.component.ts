import { JsonPipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import {
  KafkaService,
  KafkaTopic,
  KafkaTopicRequest
} from '../services/kafka.service';
import {
  RabbitBinding,
  RabbitExchange,
  RabbitQueue,
  RabbitmqService
} from '../services/rabbitmq.service';

type AdminTab = 'rabbitmq' | 'kafka';
type TopicPanel = 'detail' | 'partitions' | 'config' | null;
type AdminOperation =
  | 'queue-create'
  | 'queue-delete'
  | 'exchange-create'
  | 'exchange-delete'
  | 'binding-create'
  | 'binding-delete'
  | 'topic-create'
  | 'topic-delete'
  | 'partitions-update'
  | 'config-update';

@Component({
  standalone: true,
  imports: [JsonPipe, NgFor, NgIf, ReactiveFormsModule],
  template: `
    <section class="page-heading">
      <div><p class="eyebrow">Administración</p><h1>Mensajería</h1><p>Administra RabbitMQ y Kafka.</p></div>
    </section>

    <div class="admin-tabs" role="tablist" aria-label="Plataforma de mensajería">
      <button class="button button-outline" type="button" role="tab"
        [class.active]="activeTab === 'rabbitmq'" [attr.aria-selected]="activeTab === 'rabbitmq'"
        [disabled]="workingAction !== null" (click)="selectTab('rabbitmq')">RabbitMQ</button>
      <button class="button button-outline" type="button" role="tab"
        [class.active]="activeTab === 'kafka'" [attr.aria-selected]="activeTab === 'kafka'"
        [disabled]="workingAction !== null" (click)="selectTab('kafka')">Kafka</button>
    </div>
    <div *ngIf="successMessage" class="alert alert-success" role="status">{{ successMessage }}</div>

    <section *ngIf="activeTab === 'rabbitmq'">
      <div *ngIf="rabbitError" class="alert alert-error" role="alert">{{ rabbitError }}</div>
      <section class="form-card">
        <div class="form-heading"><h2>Colas</h2></div>
        <div *ngIf="loadingQueues" class="loading" role="status"><span class="spinner"></span> Cargando colas…</div>
        <div *ngIf="!loadingQueues && queues.length === 0" class="empty-state">No hay colas registradas.</div>
        <div *ngIf="!loadingQueues && queues.length > 0" class="table-wrap">
          <table>
            <thead><tr><th>Nombre</th><th>Durable</th><th>Acciones</th></tr></thead>
            <tbody><tr *ngFor="let queue of queues">
              <td>{{ queue.name }}</td><td>{{ queue.durable ? 'Sí' : 'No' }}</td>
              <td><button class="text-button text-button-danger" type="button"
                [disabled]="workingAction !== null" (click)="deleteQueue(queue)">
                {{ workingAction === 'queue-delete' && workingTarget === queue.name ? 'Eliminando…' : 'Eliminar' }}
              </button></td>
            </tr></tbody>
          </table>
        </div>
      </section>

      <div class="admin-grid">
        <section class="form-card">
          <div class="form-heading"><h2>Crear cola</h2></div>
          <form [formGroup]="queueForm" (ngSubmit)="createQueue()">
            <div class="form-grid">
              <label>Nombre<input formControlName="name" placeholder="cola-eventos"></label>
              <label class="checkbox-field">Durable<input type="checkbox" formControlName="durable"></label>
            </div>
            <button class="button button-primary" type="submit"
              [disabled]="workingAction !== null || queueForm.invalid">
              {{ workingAction === 'queue-create' ? 'Creando…' : 'Crear cola' }}
            </button>
          </form>
        </section>

        <section class="form-card">
          <div class="form-heading"><h2>Exchanges</h2></div>
          <form [formGroup]="exchangeForm" (ngSubmit)="createExchange()">
            <div class="form-grid">
              <label>Nombre<input formControlName="name" placeholder="eventos"></label>
              <label>Tipo<select formControlName="type">
                <option value="direct">direct</option><option value="fanout">fanout</option>
                <option value="topic">topic</option><option value="headers">headers</option>
              </select></label>
              <label class="checkbox-field">Durable<input type="checkbox" formControlName="durable"></label>
            </div>
            <button class="button button-primary" type="submit"
              [disabled]="workingAction !== null || exchangeForm.invalid">
              {{ workingAction === 'exchange-create' ? 'Creando…' : 'Crear exchange' }}
            </button>
          </form>
          <form class="inline-delete-form" [formGroup]="exchangeDeleteForm" (ngSubmit)="deleteExchange()">
            <label>Eliminar exchange por nombre<input formControlName="name" placeholder="Nombre exacto"></label>
            <button class="button button-outline" type="submit"
              [disabled]="workingAction !== null || exchangeDeleteForm.invalid">
              {{ workingAction === 'exchange-delete' ? 'Eliminando…' : 'Eliminar exchange' }}
            </button>
          </form>
        </section>

        <section class="form-card">
          <div class="form-heading"><h2>Bindings</h2></div>
          <form [formGroup]="bindingForm" (ngSubmit)="createBinding()">
            <div class="form-grid">
              <label>Cola<input formControlName="queue" placeholder="cola-eventos"></label>
              <label>Exchange<input formControlName="exchange" placeholder="eventos"></label>
              <label>Routing key<input formControlName="routingKey" placeholder="evento.creado"></label>
            </div>
            <div class="admin-actions">
              <button class="button button-primary" type="submit"
                [disabled]="workingAction !== null || bindingForm.invalid">
                {{ workingAction === 'binding-create' ? 'Creando…' : 'Crear binding' }}
              </button>
              <button class="button button-outline" type="button"
                [disabled]="workingAction !== null || bindingForm.invalid" (click)="deleteBinding()">
                {{ workingAction === 'binding-delete' ? 'Eliminando…' : 'Eliminar binding' }}
              </button>
            </div>
          </form>
        </section>
      </div>
    </section>

    <section *ngIf="activeTab === 'kafka'">
      <div *ngIf="kafkaError" class="alert alert-error" role="alert">{{ kafkaError }}</div>
      <section class="form-card">
        <div class="form-heading"><h2>Crear tópico</h2></div>
        <form [formGroup]="topicForm" (ngSubmit)="createTopic()">
          <div class="form-grid">
            <label>Nombre<input formControlName="name" placeholder="ordenes"></label>
            <label>Particiones<input type="number" min="1" formControlName="partitions"></label>
            <label>Factor de replicación<input type="number" min="1" formControlName="replicationFactor"></label>
          </div>
          <button class="button button-primary" type="submit"
            [disabled]="workingAction !== null || topicForm.invalid">
            {{ workingAction === 'topic-create' ? 'Creando…' : 'Crear tópico' }}
          </button>
        </form>
      </section>

      <section class="form-card">
        <div class="form-heading"><h2>Tópicos</h2></div>
        <div *ngIf="loadingTopics" class="loading" role="status"><span class="spinner"></span> Cargando tópicos…</div>
        <div *ngIf="!loadingTopics && topics.length === 0" class="empty-state">No hay tópicos registrados.</div>
        <div *ngIf="!loadingTopics && topics.length > 0" class="table-wrap">
          <table>
            <thead><tr><th>Nombre</th><th>Particiones</th><th>Replicación</th><th>Acciones</th></tr></thead>
            <tbody><tr *ngFor="let topic of topics">
              <td>{{ topic.name }}</td><td>{{ topic.partitions }}</td><td>{{ topic.replicationFactor }}</td>
              <td><div class="admin-actions">
                <button class="text-button" type="button" [disabled]="workingAction !== null"
                  (click)="showTopicDetail(topic.name)">Ver detalle</button>
                <button class="text-button" type="button" [disabled]="workingAction !== null"
                  (click)="startPartitionsUpdate(topic)">Aumentar particiones</button>
                <button class="text-button" type="button" [disabled]="workingAction !== null"
                  (click)="startConfigUpdate(topic)">Configurar</button>
                <button class="text-button text-button-danger" type="button" [disabled]="workingAction !== null"
                  (click)="deleteTopic(topic)">{{ workingAction === 'topic-delete' && workingTarget === topic.name ? 'Eliminando…' : 'Eliminar' }}</button>
              </div></td>
            </tr></tbody>
          </table>
        </div>
      </section>

      <section *ngIf="selectedTopicName" class="form-card">
        <div class="form-heading">
          <h2>{{ selectedTopicName }}</h2>
          <button class="text-button" type="button" (click)="closeTopicPanel()">Cerrar</button>
        </div>
        <div *ngIf="topicPanel === 'detail'">
          <div *ngIf="loadingTopic" class="loading" role="status"><span class="spinner"></span> Cargando detalle…</div>
          <pre *ngIf="!loadingTopic && topicDetail">{{ topicDetail | json }}</pre>
        </div>
        <form *ngIf="topicPanel === 'partitions'" [formGroup]="partitionsForm" (ngSubmit)="updateTopicPartitions()">
          <p class="muted">El nuevo total debe ser mayor que el número actual de particiones.</p>
          <label>Nuevo total de particiones<input type="number" min="1" formControlName="partitions"></label>
          <button class="button button-primary" type="submit"
            [disabled]="workingAction !== null || partitionsForm.invalid">
            {{ workingAction === 'partitions-update' ? 'Guardando…' : 'Guardar particiones' }}
          </button>
        </form>
        <form *ngIf="topicPanel === 'config'" [formGroup]="configForm" (ngSubmit)="updateTopicConfig()">
          <label>Configuración (objeto JSON)
            <textarea rows="6" formControlName="configs" placeholder='{"retention.ms":"604800000"}'></textarea>
          </label>
          <button class="button button-primary" type="submit"
            [disabled]="workingAction !== null || configForm.invalid">
            {{ workingAction === 'config-update' ? 'Guardando…' : 'Guardar configuración' }}
          </button>
        </form>
      </section>

      <section class="form-card">
        <div class="form-heading"><h2>Consumer groups</h2></div>
        <div *ngIf="loadingGroups" class="loading" role="status"><span class="spinner"></span> Cargando consumer groups…</div>
        <div *ngIf="!loadingGroups && consumerGroups.length === 0" class="empty-state">No hay consumer groups registrados.</div>
        <pre *ngFor="let group of consumerGroups">{{ group | json }}</pre>
      </section>
    </section>
  `
})
export class AdminMensajeriaComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly rabbitmq = inject(RabbitmqService);
  private readonly kafka = inject(KafkaService);

  protected activeTab: AdminTab = 'rabbitmq';
  protected queues: RabbitQueue[] = [];
  protected topics: KafkaTopic[] = [];
  protected consumerGroups: unknown[] = [];
  protected loadingQueues = false;
  protected loadingTopics = false;
  protected loadingGroups = false;
  protected loadingTopic = false;
  protected rabbitError = '';
  protected kafkaError = '';
  protected successMessage = '';
  protected workingAction: AdminOperation | null = null;
  protected workingTarget: string | null = null;
  protected selectedTopicName = '';
  protected topicPanel: TopicPanel = null;
  protected topicDetail: KafkaTopic | null = null;

  protected readonly queueForm = this.fb.group({
    name: ['', Validators.required],
    durable: [true]
  });
  protected readonly exchangeForm = this.fb.group({
    name: ['', Validators.required],
    type: ['direct', Validators.required],
    durable: [true]
  });
  protected readonly exchangeDeleteForm = this.fb.group({
    name: ['', Validators.required]
  });
  protected readonly bindingForm = this.fb.group({
    queue: ['', Validators.required],
    exchange: ['', Validators.required],
    routingKey: ['', Validators.required]
  });
  protected readonly topicForm = this.fb.group({
    name: ['', Validators.required],
    partitions: [1, [Validators.required, Validators.min(1)]],
    replicationFactor: [3, [Validators.required, Validators.min(1)]]
  });
  protected readonly partitionsForm = this.fb.group({
    partitions: [1, [Validators.required, Validators.min(1)]]
  });
  protected readonly configForm = this.fb.group({
    configs: ['{}', Validators.required]
  });

  constructor() {
    this.loadQueues();
  }

  protected selectTab(tab: AdminTab): void {
    if (this.workingAction !== null) {
      return;
    }

    this.activeTab = tab;
    this.successMessage = '';
    if (tab === 'rabbitmq') {
      this.loadQueues();
    } else {
      this.loadTopics();
      this.loadConsumerGroups();
    }
  }

  protected createQueue(): void {
    if (this.queueForm.invalid) {
      return;
    }

    const queue: RabbitQueue = this.queueForm.getRawValue();
    this.runRabbit(
      'queue-create',
      this.rabbitmq.createQueue(queue),
      'No se pudo crear la cola.',
      `Cola "${queue.name}" creada.`,
      () => {
        this.queueForm.reset({ name: '', durable: true });
        this.loadQueues();
      }
    );
  }

  protected deleteQueue(queue: RabbitQueue): void {
    if (this.workingAction !== null ||
        !window.confirm(`¿Eliminar la cola "${queue.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    this.runRabbit(
      'queue-delete',
      this.rabbitmq.deleteQueue(queue.name),
      `No se pudo eliminar la cola "${queue.name}".`,
      `Cola "${queue.name}" eliminada.`,
      () => this.queues = this.queues.filter((item) => item.name !== queue.name),
      queue.name
    );
  }

  protected createExchange(): void {
    if (this.exchangeForm.invalid) {
      return;
    }

    const exchange: RabbitExchange = this.exchangeForm.getRawValue();
    this.runRabbit(
      'exchange-create',
      this.rabbitmq.createExchange(exchange),
      `No se pudo crear el exchange "${exchange.name}".`,
      `Exchange "${exchange.name}" creado.`,
      () => this.exchangeForm.reset({ name: '', type: 'direct', durable: true })
    );
  }

  protected deleteExchange(): void {
    if (this.exchangeDeleteForm.invalid) {
      return;
    }

    const name = this.exchangeDeleteForm.controls.name.value;
    if (!window.confirm(`¿Eliminar el exchange "${name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    this.runRabbit(
      'exchange-delete',
      this.rabbitmq.deleteExchange(name),
      `No se pudo eliminar el exchange "${name}".`,
      `Exchange "${name}" eliminado.`,
      () => this.exchangeDeleteForm.reset({ name: '' })
    );
  }

  protected createBinding(): void {
    if (this.bindingForm.invalid) {
      return;
    }

    const binding: RabbitBinding = this.bindingForm.getRawValue();
    this.runRabbit(
      'binding-create',
      this.rabbitmq.createBinding(binding),
      'No se pudo crear el binding.',
      `Binding para "${binding.queue}" creado.`,
      () => this.bindingForm.reset({ queue: '', exchange: '', routingKey: '' })
    );
  }

  protected deleteBinding(): void {
    if (this.bindingForm.invalid) {
      return;
    }

    const binding: RabbitBinding = this.bindingForm.getRawValue();
    if (!window.confirm(`¿Eliminar el binding de "${binding.queue}" a "${binding.exchange}"?`)) {
      return;
    }

    this.runRabbit(
      'binding-delete',
      this.rabbitmq.deleteBinding(binding),
      'No se pudo eliminar el binding.',
      `Binding de "${binding.queue}" a "${binding.exchange}" eliminado.`,
      () => this.bindingForm.reset({ queue: '', exchange: '', routingKey: '' })
    );
  }

  protected createTopic(): void {
    if (this.topicForm.invalid) {
      return;
    }

    const topic: KafkaTopicRequest = this.topicForm.getRawValue();
    this.runKafka(
      'topic-create',
      this.kafka.createTopic(topic),
      `No se pudo crear el tópico "${topic.name}".`,
      `Tópico "${topic.name}" creado.`,
      () => {
        this.topicForm.reset({ name: '', partitions: 1, replicationFactor: 3 });
        this.loadTopics();
      }
    );
  }

  protected showTopicDetail(name: string): void {
    this.selectedTopicName = name;
    this.topicPanel = 'detail';
    this.topicDetail = null;
    this.loadingTopic = true;
    this.kafka.getTopic(name).subscribe({
      next: (topic) => {
        this.topicDetail = topic;
        this.loadingTopic = false;
      },
      error: (error: unknown) => {
        this.loadingTopic = false;
        this.kafkaError = this.getErrorMessage(error, `No se pudo cargar el tópico "${name}".`);
      }
    });
  }

  protected startPartitionsUpdate(topic: KafkaTopic): void {
    this.selectedTopicName = topic.name;
    this.topicPanel = 'partitions';
    this.partitionsForm.reset({ partitions: topic.partitions + 1 });
  }

  protected startConfigUpdate(topic: KafkaTopic): void {
    this.selectedTopicName = topic.name;
    this.topicPanel = 'config';
    this.configForm.reset({ configs: JSON.stringify(topic.configs ?? {}, null, 2) });
  }

  protected updateTopicPartitions(): void {
    if (this.partitionsForm.invalid || !this.selectedTopicName) {
      return;
    }

    const partitions = this.partitionsForm.controls.partitions.value;
    const currentTopic = this.topics.find((topic) => topic.name === this.selectedTopicName);
    if (currentTopic && partitions <= currentTopic.partitions) {
      this.kafkaError = `El número de particiones debe ser mayor que ${currentTopic.partitions}.`;
      return;
    }

    const name = this.selectedTopicName;
    this.runKafka(
      'partitions-update',
      this.kafka.updatePartitions(name, { partitions }),
      `No se pudieron actualizar las particiones de "${name}".`,
      `Particiones de "${name}" actualizadas.`,
      () => {
        this.loadTopics();
        this.showTopicDetail(name);
      }
    );
  }

  protected updateTopicConfig(): void {
    if (this.configForm.invalid || !this.selectedTopicName) {
      return;
    }

    const configs = this.parseConfigs(this.configForm.controls.configs.value);
    if (!configs) {
      return;
    }

    const name = this.selectedTopicName;
    this.runKafka(
      'config-update',
      this.kafka.updateConfig(name, { configs }),
      `No se pudo actualizar la configuración de "${name}".`,
      `Configuración de "${name}" actualizada.`,
      () => {
        this.loadTopics();
        this.showTopicDetail(name);
      }
    );
  }

  protected deleteTopic(topic: KafkaTopic): void {
    if (this.workingAction !== null ||
        !window.confirm(`¿Eliminar el tópico "${topic.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    this.runKafka(
      'topic-delete',
      this.kafka.deleteTopic(topic.name),
      `No se pudo eliminar el tópico "${topic.name}".`,
      `Tópico "${topic.name}" eliminado.`,
      () => {
        this.topics = this.topics.filter((item) => item.name !== topic.name);
        if (this.selectedTopicName === topic.name) {
          this.closeTopicPanel();
        }
      },
      topic.name
    );
  }

  protected closeTopicPanel(): void {
    this.selectedTopicName = '';
    this.topicPanel = null;
    this.topicDetail = null;
    this.loadingTopic = false;
  }

  private loadQueues(): void {
    this.loadingQueues = true;
    this.rabbitError = '';
    this.rabbitmq.listQueues().subscribe({
      next: (queues) => {
        this.queues = queues;
        this.loadingQueues = false;
      },
      error: (error: unknown) => {
        this.loadingQueues = false;
        this.rabbitError = this.getErrorMessage(error, 'No se pudieron cargar las colas de RabbitMQ.');
      }
    });
  }

  private loadTopics(): void {
    this.loadingTopics = true;
    this.kafkaError = '';
    this.kafka.listTopics().subscribe({
      next: (topics) => {
        this.topics = topics;
        this.loadingTopics = false;
      },
      error: (error: unknown) => {
        this.loadingTopics = false;
        this.kafkaError = this.getErrorMessage(error, 'No se pudieron cargar los tópicos de Kafka.');
      }
    });
  }

  private loadConsumerGroups(): void {
    this.loadingGroups = true;
    this.kafkaError = '';
    this.kafka.listConsumerGroups().subscribe({
      next: (groups) => {
        this.consumerGroups = groups;
        this.loadingGroups = false;
      },
      error: (error: unknown) => {
        this.loadingGroups = false;
        this.kafkaError = this.getErrorMessage(error, 'No se pudieron cargar los consumer groups de Kafka.');
      }
    });
  }

  private runRabbit<T>(
    action: AdminOperation,
    request: Observable<T>,
    fallback: string,
    success: string,
    afterSuccess: () => void,
    target?: string
  ): void {
    if (this.workingAction !== null) {
      return;
    }

    this.workingAction = action;
    this.workingTarget = target ?? null;
    this.rabbitError = '';
    this.successMessage = '';
    request.subscribe({
      next: () => {
        this.workingAction = null;
        this.workingTarget = null;
        this.successMessage = success;
        afterSuccess();
      },
      error: (error: unknown) => {
        this.workingAction = null;
        this.workingTarget = null;
        this.rabbitError = this.getErrorMessage(error, fallback);
      }
    });
  }

  private runKafka<T>(
    action: AdminOperation,
    request: Observable<T>,
    fallback: string,
    success: string,
    afterSuccess: () => void,
    target?: string
  ): void {
    if (this.workingAction !== null) {
      return;
    }

    this.workingAction = action;
    this.workingTarget = target ?? null;
    this.kafkaError = '';
    this.successMessage = '';
    request.subscribe({
      next: () => {
        this.workingAction = null;
        this.workingTarget = null;
        this.successMessage = success;
        afterSuccess();
      },
      error: (error: unknown) => {
        this.workingAction = null;
        this.workingTarget = null;
        this.kafkaError = this.getErrorMessage(error, fallback);
      }
    });
  }

  private parseConfigs(value: string): Record<string, string> | null {
    let parsed: unknown;
    try {
      parsed = JSON.parse(value);
    } catch {
      this.kafkaError = 'La configuración debe ser un objeto JSON válido.';
      return null;
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      this.kafkaError = 'La configuración debe ser un objeto JSON.';
      return null;
    }

    const configs: Record<string, string> = {};
    for (const [key, configValue] of Object.entries(parsed)) {
      if (typeof configValue !== 'string') {
        this.kafkaError = `El valor de "${key}" debe ser texto.`;
        return null;
      }
      configs[key] = configValue;
    }
    return configs;
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (typeof error === 'object' && error !== null && 'error' in error) {
      const body = error.error;
      if (typeof body === 'string') {
        return body;
      }
      if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') {
        return body.message;
      }
    }
    return fallback;
  }
}
