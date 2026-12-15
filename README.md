<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-readme-dark.png" />
    <img src="docs/images/logo-readme.png" alt="Clockwise" height="70" />
  </picture>
</p>

<p align="center"><strong>Saiba a hora de bater o ponto e ir embora.</strong></p>

O Clockwise acompanha a sua jornada de trabalho em tempo real. Você registra a entrada, a saída e a volta do almoço e o fim do expediente, e ele mostra quanto você já trabalhou, quantas horas extras fez e a que horas pode sair.

Funciona direto no navegador, sem cadastro e sem login. Seus horários ficam só no seu dispositivo e não são enviados para nenhum servidor.

![Painel do Clockwise durante as horas extras](docs/images/dashboard.png)

## O que o Clockwise mostra

- **Tempo trabalhado ao vivo**, segundo a segundo, sem contar o almoço.
- **Quando você pode sair:** o fim da jornada regular, o horário para bater a sua meta de horas extras e o horário máximo antes de passar do limite.
- **Quanto falta:** horas restantes da jornada e horas extras ainda disponíveis.
- **Uma barra de progresso** com a jornada regular, a faixa de horas extras e um marcador da sua meta.
- **Um histórico** com cada dia trabalhado, o total de horas extras da semana e do mês e o saldo do banco de horas.
- **O planejamento do dia:** lance os horários que você pretende fazer e veja a que horas vai sair e com que saldo.

## Como usar

### 1. Ajuste a sua jornada

Abra as configurações pela engrenagem no canto superior direito e informe:

| Configuração | O que é | Padrão |
|---|---|---|
| Jornada diária | Quanto você trabalha por dia | 8h00 |
| Limite de horas extras | O máximo de horas extras por dia | 2h00 |
| Meta de horas extras | Quanto você quer fazer hoje (opcional, até o limite) | 0h00 |
| Horários padrão | Seu horário de costume para entrada, almoço e saída (cada um opcional) | 08:00, 12:00, 13:00, 17:00 |
| Saldo inicial do banco de horas | Horas que você já tinha no banco, ou devia (negativo), antes de usar o Clockwise | 0h00 |
| Contar dias a partir de | A data desse saldo: dias registrados antes dela não entram de novo no banco (opcional) | — |
| Aparência | Claro, escuro ou o tema do sistema | Sistema |
| Formato de horário | 24 horas ou 12 horas (AM/PM) | 24 horas |

As mudanças valem para hoje e para os próximos dias. Os dias que já passaram continuam calculados com a jornada da época.

<img src="docs/images/settings.png" alt="Configurações" width="720" />

### 2. Registre os horários ao longo do dia

Em **Time entries** há quatro marcações: entrada (*Clock in*), saída para o almoço (*Lunch out*), volta do almoço (*Lunch in*) e saída (*Clock out*).

- Toque em **Now** para registrar o horário atual. O botão fica desativado quando a marcação ainda não pode ser feita, como a volta do almoço antes da saída.
- Toque no **lápis** para digitar um horário, por exemplo se você esqueceu de marcar na hora. O campo já vem com o seu horário padrão.
- Toque no **×** para apagar uma marcação.

Tudo é salvo automaticamente. Você pode fechar a aba e voltar depois: o contador continua certo, porque é calculado a partir dos horários registrados.

Não almoçou? Registre só a entrada e a saída.

#### Planeje o dia

Você também pode lançar horários que ainda não chegaram. Eles aparecem como **Planned** e não contam como tempo trabalhado até a hora chegar, mas já entram na previsão: com um almoço planejado de 1h30, o fim da jornada já considera 1h30 de almoço. Com uma saída planejada, o card *Clock out* mostra o saldo que o dia vai ter.

- **Fill in default times** preenche de uma vez as marcações vazias com os seus horários padrão.
- Na hora de uma marcação planejada, toque em **Now** para trocar pelo horário real, ou deixe como está se o horário se cumpriu.

### 3. Acompanhe o contador

A cor do indicador mostra em que ponto do dia você está:

| Cor | Significado |
|---|---|
| 🔵 Azul | Jornada regular em andamento |
| 🟢 Verde | Fazendo horas extras |
| 🟡 Amarelo | Faltam 15 minutos ou menos para o limite de horas extras |
| 🔴 Vermelho | Limite atingido ou ultrapassado (mostra o tempo excedente) |
| ⚪ Cinza | No almoço, ainda não começou ou dia encerrado |

Durante o almoço o contador fica pausado. Até você voltar, os horários de saída aparecem como **Provisional**, porque dependem de quanto tempo o almoço vai durar.

![Contador pausado durante o almoço, com previsão provisória](docs/images/lunch-break.png)

Passou do limite? O Clockwise não impede nada: o contador segue rodando e mostra quanto você excedeu.

![Limite de horas extras ultrapassado](docs/images/limit-exceeded.png)

### 4. Consulte o histórico

Na aba **History** ficam todos os dias registrados, mês a mês, com o tempo trabalhado e as horas extras de cada um. No topo estão o saldo do banco de horas e o total de horas extras do mês e da semana atual.

O **banco de horas** parte do saldo inicial das configurações e soma, de cada dia encerrado, a diferença entre o tempo trabalhado e a jornada: um dia mais curto desconta do saldo. O dia de hoje, enquanto não termina, só soma as horas extras que já fez, para o saldo não cair ao longo do dia. Dias incompletos não entram.

- Use o **lápis** para corrigir os horários de um dia anterior.
- Use a **lixeira** para excluir um dia.
- Use **Log day** para lançar um dia que você não registrou.

Um dia sem marcação de saída aparece como **Incomplete**. Nesse caso o Clockwise conta só os períodos fechados, sem somar horas até o dia seguinte.

![Histórico do mês](docs/images/history.png)

## No celular e no modo escuro

O Clockwise se adapta à tela do celular e segue o tema claro ou escuro do sistema, ou o que você escolher nas configurações.

<p>
  <img src="docs/images/mobile.png" alt="Clockwise no celular" width="300" />
  &nbsp;
  <img src="docs/images/dashboard-dark.png" alt="Clockwise no modo escuro" width="520" />
</p>

## Seus dados

- **Ficam no seu navegador.** Não há conta, servidor, cookies nem rastreamento.
- **São de um navegador só.** Outro navegador ou outro dispositivo começa vazio.
- **Limpar os dados de navegação apaga os registros.** Para não perder nada, use **Export JSON** nas configurações de vez em quando.
- **Para trocar de computador**, exporte o backup em um e use **Import JSON** no outro. A importação confere o arquivo antes de substituir os dados atuais.
- **Clear all data** apaga tudo deste navegador, depois de pedir confirmação.

## Perguntas frequentes

**Esqueci de marcar a entrada. E agora?**
Toque no lápis ao lado de *Clock in* e digite o horário em que você chegou. Os cálculos se ajustam na hora.

**Posso registrar um horário no futuro?**
Sim, no dia de hoje, para planejar o dia. Ele fica marcado como *Planned* e só conta quando a hora chegar. As marcações precisam estar em ordem (entrada, saída para o almoço, volta, saída).

**E se eu trabalhar depois da meia-noite?**
Por enquanto cada jornada precisa começar e terminar no mesmo dia.

**Mudei a jornada nas configurações. O histórico muda?**
Não. Cada dia guarda a jornada que valia quando foi registrado.

---

## Para desenvolvedores

Feito com React, TypeScript, Vite, Tailwind CSS, shadcn/ui, date-fns e Vitest.

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # testes unitários e de fumaça
npm run typecheck
npm run build        # gera dist/
npm start            # serve dist/ na porta $PORT (padrão 3000)
npm run screenshots  # regenera as imagens deste README (rode npm run build antes)
```

As regras de negócio ficam em `src/features/*/domain`, como funções puras sem dependência de React. Os dados são guardados no `localStorage` na chave `clockwise:state:v1`, com versão de schema e migrações em `src/infrastructure/storage`.

As imagens deste README são geradas pelo Playwright (`scripts/screenshots.mjs`) com dados de exemplo e o relógio fixo em 14/12/2026, então cada execução produz as mesmas imagens. Os arquivos originais do logo e do ícone estão em `brand/`.

O deploy é no Railway: `railway.json` faz o build e serve a pasta `dist/` na porta que o Railway fornece.
